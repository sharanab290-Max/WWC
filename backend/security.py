import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from fastapi import Header, Query, HTTPException, Depends
from backend.database import get_connection

def hash_password(password: str) -> str:
    """Generate salted PBKDF2-HMAC-SHA256 password hash."""
    salt = secrets.token_hex(16)
    hashed = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        100_000
    ).hex()
    return f"pbkdf2:sha256:100000${salt}${hashed}"

def verify_password(password: str, stored_hash: str) -> bool:
    """Verify password against stored PBKDF2 hash, or legacy plaintext with auto-upgrade support."""
    if stored_hash.startswith("pbkdf2:sha256:"):
        parts = stored_hash.split("$")
        if len(parts) == 3:
            salt = parts[1]
            target_hash = parts[2]
            computed = hashlib.pbkdf2_hmac(
                'sha256',
                password.encode('utf-8'),
                salt.encode('utf-8'),
                100_000
            ).hex()
            return secrets.compare_digest(computed, target_hash)
    # Legacy fallback: exact match comparison to support auto-hashing on login
    return secrets.compare_digest(stored_hash, password)

def create_admin_session(admin_id: str, username: str, role: str = "super_admin", duration_hours: int = 24, ip_address: str = "127.0.0.1") -> str:
    """Generate a cryptographically secure token and persist in admin_sessions."""
    token = secrets.token_hex(32)
    expires_at = (datetime.now() + timedelta(hours=duration_hours)).isoformat()
    
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO admin_sessions (token, admin_id, username, role, expires_at, ip_address)
    VALUES (?, ?, ?, ?, ?, ?);
    """, (token, admin_id, username, role, expires_at, ip_address))
    conn.commit()
    conn.close()
    return token

def revoke_admin_session(token: str) -> bool:
    """Invalidate and delete an active admin session."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM admin_sessions WHERE token = ?;", (token,))
    affected = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return affected

def verify_super_admin(
    authorization: Optional[str] = Header(None),
    x_admin_token: Optional[str] = Header(None),
    token: Optional[str] = Query(None)
) -> Dict[str, Any]:
    """
    Enforces Role-Based Access Control (RBAC).
    Verifies that the caller possesses a valid, non-expired Super Admin session token.
    Raises 401 Unauthorized if missing, expired, or not super_admin.
    """
    tok = None
    if authorization and authorization.startswith("Bearer "):
        tok = authorization[7:].strip()
    elif x_admin_token:
        tok = x_admin_token.strip()
    elif token:
        tok = token.strip()
        
    if not tok:
        raise HTTPException(
            status_code=401,
            detail="Access Denied: Super Admin authentication token required."
        )
        
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT s.token, s.admin_id, s.username, s.role, s.expires_at, a.name, a.email, a.is_active
    FROM admin_sessions s
    JOIN admin_users a ON s.admin_id = a.id
    WHERE s.token = ? AND a.is_active = 1 AND a.role = 'super_admin';
    """, (tok,))
    session = cursor.fetchone()
    conn.close()
    
    if not session:
        raise HTTPException(
            status_code=401,
            detail="Access Denied: Invalid, expired, or unauthorized Super Admin session."
        )
        
    session_dict = dict(session)
    # Check expiration
    expires_at_str = session_dict.get("expires_at")
    if expires_at_str:
        try:
            exp = datetime.fromisoformat(expires_at_str)
            if datetime.now() > exp:
                revoke_admin_session(tok)
                raise HTTPException(
                    status_code=401,
                    detail="Access Denied: Super Admin session has expired. Please log in again."
                )
        except ValueError:
            pass
            
    return session_dict
