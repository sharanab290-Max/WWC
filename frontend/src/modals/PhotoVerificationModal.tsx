import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView, TextInput, Platform, ActivityIndicator } from 'react-native';
import { X, Camera, CheckCircle, Clock, AlertCircle, Sparkles, ChevronRight, Check, Trash2, ShieldCheck, UserCheck, RotateCcw } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';

export const PhotoVerificationModal = () => {
  const { activeModal, modalPayload, closeModal, verificationsData, uploadVerification, reviewVerification } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>(modalPayload?.category || 'meals');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'evidence' | 'coach_review'>('evidence');
  const [coachFeedbackInput, setCoachFeedbackInput] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<any>(null);
  const canvasRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Update selected category when modal opens with new payload
  React.useEffect(() => {
    if (modalPayload?.category) {
      setSelectedCategory(modalPayload.category);
    }
    if (modalPayload?.view === 'coach_review') {
      setActiveTab('coach_review');
    } else {
      setActiveTab('evidence');
    }
  }, [modalPayload]);

  // Stop web camera stream and cleanup
  const stopWebCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (_) {}
      });
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.srcObject = null;
      } catch (_) {}
    }
    setIsCameraActive(false);
  };

  // Cleanup camera stream when unmounting or closing modal
  useEffect(() => {
    return () => {
      stopWebCamera();
    };
  }, []);

  // Sync video stream when isCameraActive changes
  useEffect(() => {
    if (isCameraActive && videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [isCameraActive]);

  const categories = [
    { id: 'meals', label: 'Meals', icon: '🍽️', unit: '3 / 3 Meals' },
    { id: 'shake', label: 'Shake / Drink', icon: '🥤', unit: '1 / 1 Shake' },
    { id: 'water', label: 'Water', icon: '💧', unit: '2.5 L Goal' },
    { id: 'exercise', label: 'Exercise', icon: '🏃‍♂️', unit: '30 min' },
    { id: 'steps', label: 'Steps', icon: '👟', unit: '10,000 Steps' },
    { id: 'snacks', label: 'Snacks', icon: '🍎', unit: '1 / 1 Snack' },
  ];

  const currentCategoryObj = categories.find((c) => c.id === selectedCategory) || categories[0];
  const allItems = verificationsData?.items || [];
  const categoryItems = (verificationsData?.by_category && verificationsData.by_category[selectedCategory]) || [];

  // Fallback sample image mapping for instant desktop testing when physical camera is unavailable
  const sampleMap: Record<string, any> = {
    meals: images.recDinnerBowl,
    shake: images.shakeVerify,
    water: images.waterVerify,
    exercise: images.exerciseVerify,
    steps: images.stepsVerify,
    snacks: images.snackVerify,
  };

  // Take Live Photo: directly opens the device live camera
  const handleTakeLivePhoto = async () => {
    stopWebCamera();
    setCameraNotice(null);
    setIsConfirmed(false);

    if (Platform.OS === 'web') {
      // 1. Direct live camera viewfinder via WebRTC getUserMedia
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        let stream: MediaStream | null = null;
        let lastError: any = null;

        // Try 1: with ideal facingMode constraint (flexible, won't crash on laptops/front webcams)
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: cameraFacing || 'environment' },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (err1: any) {
          lastError = err1;
          console.log('Attempt 1 ideal facingMode camera failed, trying simple video constraint:', err1);
        }

        // Try 2: fallback to any available camera hardware on the device
        if (!stream) {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          } catch (err2: any) {
            lastError = err2;
            console.log('Attempt 2 general video camera failed:', err2);
          }
        }

        if (stream) {
          mediaStreamRef.current = stream;
          setIsCameraActive(true);
          setCameraNotice(null);
          // Directly attach to video element if already in DOM
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
          return;
        }

        // If camera stream was denied or blocked, display helpful in-app guidance without opening folders
        if (lastError) {
          if (lastError.name === 'NotAllowedError' || lastError.name === 'PermissionDeniedError') {
            setCameraNotice('Camera permission was blocked by your browser. Please click "Allow" on the camera prompt in your URL bar to open your live camera.');
          } else if (lastError.name === 'NotFoundError' || lastError.name === 'DevicesNotFoundError') {
            setCameraNotice('No physical camera device was detected. You can test using the quick sample below.');
          } else {
            setCameraNotice(`Camera unavailable (${lastError.name || 'error'}). Please check your device camera permissions.`);
          }
          return;
        }
      }

      // 2. Fallback only if navigator.mediaDevices is completely absent
      if (cameraInputRef.current) {
        cameraInputRef.current.value = '';
        cameraInputRef.current.click();
      } else {
        handleUseSamplePhoto();
      }
    } else {
      // Native Android / iOS via expo-image-picker (camera only)
      try {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          alert('Camera permission is required to capture live verification photos.');
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.85,
          base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const asset = result.assets[0];
          const photoUri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
          setCapturedPhoto(photoUri);
          setIsConfirmed(false);
        }
      } catch (err) {
        console.log('Native camera launch error:', err);
        handleUseSamplePhoto();
      }
    }
  };

  // Capture still photo from web camera stream
  const captureWebCameraPhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedPhoto(dataUrl);
        setIsConfirmed(false);
      }
    }
    stopWebCamera();
  };

  // Toggle front/back camera on web
  const toggleCameraFacing = async () => {
    stopWebCamera();
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
    try {
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: nextFacing } },
          audio: false,
        });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
      if (stream) {
        mediaStreamRef.current = stream;
        setIsCameraActive(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }
    } catch (e) {
      console.log('Error switching camera facing:', e);
    }
  };

  const handlePickCameraFile = (e: any) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setCapturedPhoto(base64);
        setIsConfirmed(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseSamplePhoto = () => {
    stopWebCamera();
    const sampleImageUri = sampleMap[selectedCategory] || images.recDinnerBowl;
    setCapturedPhoto(sampleImageUri);
    setIsConfirmed(false);
  };

  // Expose test controls for automated verification
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__photoVerificationControls = {
        takeLivePhoto: handleTakeLivePhoto,
        snapLiveCamera: captureWebCameraPhoto,
        confirmPhoto: () => setIsConfirmed(true),
        retakePhoto: () => {
          setIsConfirmed(false);
          handleTakeLivePhoto();
        },
        setLivePhoto: (uri?: string) => {
          stopWebCamera();
          setCapturedPhoto(uri || sampleMap[selectedCategory]);
          setIsConfirmed(false);
        },
        submitProof: () => handleSubmitProof(),
        switchTab: (tab: 'evidence' | 'coach_review') => setActiveTab(tab),
        getState: () => ({
          capturedPhoto: !!capturedPhoto,
          isConfirmed,
          isCameraActive,
          selectedCategory,
          activeTab,
        }),
      };
    }
  }, [capturedPhoto, isConfirmed, isCameraActive, selectedCategory, activeTab, titleInput, notesInput]);

  const handleSubmitProof = async () => {
    if (!capturedPhoto) return;
    setIsUploading(true);
    await uploadVerification(
      selectedCategory,
      capturedPhoto,
      'camera',
      titleInput || `${currentCategoryObj.label} Verification Photo`,
      notesInput,
      currentCategoryObj.unit
    );
    setIsUploading(false);
    setCapturedPhoto(null);
    setIsConfirmed(false);
    setTitleInput('');
    setNotesInput('');
  };

  const handleReviewAction = async (id: string, status: 'approved' | 'rejected') => {
    setReviewingId(id);
    await reviewVerification(id, status, coachFeedbackInput);
    setReviewingId(null);
    setCoachFeedbackInput('');
  };

  const resolvePhotoSource = (url: any) => {
    if (!url) return images.recDinnerBowl;
    if (typeof url === 'number') return url;
    if (typeof url === 'object') return url;
    if (typeof url === 'string') {
      if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
        return { uri: url };
      }
      // Match local assets
      if (url.includes('shake_verify')) return images.shakeVerify;
      if (url.includes('water_verify')) return images.waterVerify;
      if (url.includes('exercise_verify')) return images.exerciseVerify;
      if (url.includes('steps_verify')) return images.stepsVerify;
      if (url.includes('snack_verify')) return images.snackVerify;
      if (url.includes('food_oats_bowl')) return images.foodOats;
      if (url.includes('rec_dinner_bowl')) return images.recDinnerBowl;
      return { uri: `http://localhost:8000${url}` };
    }
    return images.recDinnerBowl;
  };

  if (activeModal !== 'PhotoVerification') return null;

  return (
    <Modal visible={true} transparent={true} animationType="fade" onRequestClose={closeModal}>
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <View style={styles.iconCircle}>
                <Camera size={18} color="#FFFFFF" strokeWidth={2.4} />
              </View>
              <View>
                <Text style={styles.headerTitle}>Live Photo Verification</Text>
                <Text style={styles.headerSub}>Real-time camera proof for Coach Priya</Text>
              </View>
            </View>
            <TouchableOpacity onPress={closeModal} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={19} color="#475569" />
            </TouchableOpacity>
          </View>

          {/* Mode Tabs: User Evidence vs Coach Review */}
          <View style={styles.modeTabBar}>
            <TouchableOpacity
              style={[styles.modeTab, activeTab === 'evidence' && styles.modeTabActive]}
              onPress={() => setActiveTab('evidence')}
              activeOpacity={0.8}
            >
              <ShieldCheck size={14} color={activeTab === 'evidence' ? '#FFFFFF' : '#475569'} />
              <Text style={[styles.modeTabText, activeTab === 'evidence' && styles.modeTabTextActive]}>
                My Photo Proofs ({allItems.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeTab, activeTab === 'coach_review' && styles.modeTabActive]}
              onPress={() => setActiveTab('coach_review')}
              activeOpacity={0.8}
            >
              <UserCheck size={14} color={activeTab === 'coach_review' ? '#FFFFFF' : '#475569'} />
              <Text style={[styles.modeTabText, activeTab === 'coach_review' && styles.modeTabTextActive]}>
                Coach Priya Review {verificationsData?.pending_count ? `(${verificationsData.pending_count} Pending)` : ''}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Category Chips Bar */}
          <View style={styles.categoryScrollWrap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryChipsRow}>
              {categories.map((c) => {
                const isSelected = selectedCategory === c.id;
                const count = (verificationsData?.by_category && verificationsData.by_category[c.id]?.length) || 0;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                    onPress={() => {
                      setSelectedCategory(c.id);
                      setCapturedPhoto(null);
                      stopWebCamera();
                    }}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.categoryChipIcon}>{c.icon}</Text>
                    <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextActive]}>
                      {c.label} {count > 0 ? `(${count})` : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
            {activeTab === 'evidence' ? (
              <>
                {/* Upload Action Box */}
                <View style={styles.uploadCard}>
                  <Text style={styles.uploadCardTitle}>
                    Add Live Photo Evidence for {currentCategoryObj.label}
                  </Text>
                  <Text style={styles.uploadCardSub}>
                    Capture a real-time photo with your camera to verify your {currentCategoryObj.unit}
                  </Text>

                  {/* Hidden web camera capture input */}
                  {Platform.OS === 'web' && (
                    <input
                      ref={cameraInputRef as any}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      style={{ display: 'none' }}
                      onChange={handlePickCameraFile}
                    />
                  )}

                  {/* Single Dedicated "Take Live Photo" Option (Gallery removed completely) */}
                  <TouchableOpacity
                    style={styles.liveCameraHeroBtn}
                    onPress={handleTakeLivePhoto}
                    activeOpacity={0.85}
                  >
                    <View style={styles.liveCameraHeroIconWrap}>
                      <Camera size={22} color="#FFFFFF" strokeWidth={2.4} />
                    </View>
                    <View style={styles.liveCameraHeroTextWrap}>
                      <Text style={styles.liveCameraHeroTitle}>Take Live Photo</Text>
                      <Text style={styles.liveCameraHeroSub}>Open live device camera directly</Text>
                    </View>
                    <ChevronRight size={18} color="#FFFFFF" opacity={0.8} />
                  </TouchableOpacity>

                  {/* Camera Notice / Permission Warning */}
                  {cameraNotice && (
                    <View style={styles.cameraNoticeBox}>
                      <AlertCircle size={16} color="#DF7836" style={{ marginTop: 2 }} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cameraNoticeText}>{cameraNotice}</Text>
                        <TouchableOpacity
                          style={styles.retryCameraBtn}
                          onPress={handleTakeLivePhoto}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.retryCameraBtnText}>🔄 Retry Opening Camera</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* Live Web Camera Viewfinder */}
                  {Platform.OS === 'web' && isCameraActive && (
                    <View style={styles.viewfinderBox}>
                      <View style={styles.viewfinderHeader}>
                        <View style={styles.viewfinderLiveTag}>
                          <View style={styles.viewfinderDot} />
                          <Text style={styles.viewfinderLiveText}>Live Camera Active</Text>
                        </View>
                        <TouchableOpacity onPress={stopWebCamera} style={styles.viewfinderCloseBtn} activeOpacity={0.7}>
                          <X size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>

                      <View style={styles.videoWrap}>
                        <video
                          ref={(el) => {
                            videoRef.current = el;
                            if (el && mediaStreamRef.current && el.srcObject !== mediaStreamRef.current) {
                              el.srcObject = mediaStreamRef.current;
                              el.play().catch(() => {});
                            }
                          }}
                          autoPlay
                          playsInline
                          muted
                          style={{
                            width: '100%',
                            height: 220,
                            objectFit: 'cover',
                            borderRadius: 12,
                            backgroundColor: '#0F172A',
                          }}
                        />
                        {/* Viewfinder corner brackets */}
                        <View style={styles.viewfinderGrid} pointerEvents="none">
                          <View style={[styles.cornerBracket, styles.cornerTL]} />
                          <View style={[styles.cornerBracket, styles.cornerTR]} />
                          <View style={[styles.cornerBracket, styles.cornerBL]} />
                          <View style={[styles.cornerBracket, styles.cornerBR]} />
                        </View>
                      </View>

                      <canvas ref={canvasRef as any} style={{ display: 'none' }} />

                      {/* Shutter controls */}
                      <View style={styles.viewfinderControls}>
                        <TouchableOpacity style={styles.viewfinderAuxBtn} onPress={toggleCameraFacing} activeOpacity={0.75}>
                          <RotateCcw size={15} color="#FFFFFF" />
                          <Text style={styles.viewfinderAuxText}>Flip</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.shutterBtn} onPress={captureWebCameraPhoto} activeOpacity={0.85}>
                          <View style={styles.shutterRing}>
                            <View style={styles.shutterCenter}>
                              <Camera size={20} color="#FFFFFF" strokeWidth={2.4} />
                            </View>
                          </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.viewfinderAuxBtn} onPress={stopWebCamera} activeOpacity={0.75}>
                          <X size={15} color="#FFFFFF" />
                          <Text style={styles.viewfinderAuxText}>Cancel</Text>
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.viewfinderHint}>Tap the green shutter button to capture photo</Text>
                    </View>
                  )}

                  {/* Desktop Quick-Sample Button for testing without physical camera */}
                  <TouchableOpacity
                    style={styles.sampleQuickLink}
                    onPress={handleUseSamplePhoto}
                    activeOpacity={0.7}
                  >
                    <Sparkles size={12} color="#234733" />
                    <Text style={styles.sampleQuickText}>Quick-fill sample live photo</Text>
                  </TouchableOpacity>

                  {/* Photo Preview & Submission Form */}
                  {capturedPhoto ? (
                    <View style={styles.previewContainer}>
                      <View style={styles.previewImageWrap}>
                        <Image
                          source={resolvePhotoSource(capturedPhoto)}
                          style={styles.previewImage as any}
                          resizeMode="cover"
                        />
                        <View style={[styles.sourceBadge, isConfirmed && styles.sourceBadgeConfirmed]}>
                          <Text style={styles.sourceBadgeText}>
                            {isConfirmed ? '✓ Live Photo Confirmed' : '📷 Live Photo Preview'}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={styles.removePhotoBtn}
                          onPress={() => {
                            setCapturedPhoto(null);
                            setIsConfirmed(false);
                            stopWebCamera();
                          }}
                          activeOpacity={0.7}
                        >
                          <Trash2 size={14} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>

                      {/* Stage 1: Unconfirmed Preview - Retake vs Confirm options */}
                      {!isConfirmed ? (
                        <View style={styles.previewActionsCard}>
                          <View style={styles.previewPromptRow}>
                            <Sparkles size={14} color="#234733" />
                            <Text style={styles.previewPromptText}>
                              Photo captured! Confirm to proceed or retake if needed.
                            </Text>
                          </View>

                          <View style={styles.previewBtnRow}>
                            <TouchableOpacity
                              style={styles.retakeBtn}
                              onPress={handleTakeLivePhoto}
                              activeOpacity={0.8}
                            >
                              <RotateCcw size={15} color="#DF7836" strokeWidth={2.4} />
                              <Text style={styles.retakeBtnText}>Retake Photo</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.confirmBtn}
                              onPress={() => setIsConfirmed(true)}
                              activeOpacity={0.8}
                            >
                              <Check size={16} color="#FFFFFF" strokeWidth={2.6} />
                              <Text style={styles.confirmBtnText}>Confirm Photo</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ) : (
                        /* Stage 2: Confirmed - Title, Notes & Submission to Coach */
                        <View style={styles.confirmedBox}>
                          <View style={styles.confirmedBanner}>
                            <View style={styles.confirmedPill}>
                              <CheckCircle size={13} color="#234733" strokeWidth={2.4} />
                              <Text style={styles.confirmedPillText}>Live Photo Confirmed & Ready</Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => {
                                setIsConfirmed(false);
                                handleTakeLivePhoto();
                              }}
                              activeOpacity={0.7}
                              style={styles.reEditLink}
                            >
                              <Text style={styles.reEditText}>Retake Photo</Text>
                            </TouchableOpacity>
                          </View>

                          <View style={styles.inputGroup}>
                            <TextInput
                              style={styles.textInput}
                              placeholder={`Evidence title (e.g. ${currentCategoryObj.label} verification)`}
                              placeholderTextColor="#94A3B8"
                              value={titleInput}
                              onChangeText={setTitleInput}
                            />
                            <TextInput
                              style={[styles.textInput, { height: 60 }]}
                              placeholder="Notes or portion details (optional)"
                              placeholderTextColor="#94A3B8"
                              value={notesInput}
                              onChangeText={setNotesInput}
                              multiline
                            />
                          </View>

                          <TouchableOpacity
                            style={[styles.submitEvidenceBtn, isUploading && styles.submitBtnDisabled]}
                            onPress={handleSubmitProof}
                            disabled={isUploading}
                            activeOpacity={0.85}
                          >
                            {isUploading ? (
                              <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                              <>
                                <CheckCircle size={17} color="#FFFFFF" strokeWidth={2.4} />
                                <Text style={styles.submitEvidenceText}>Submit to Coach for Verification</Text>
                              </>
                            )}
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ) : null}
                </View>

                {/* List of Uploaded Photos for this category */}
                <View style={styles.listSection}>
                  <Text style={styles.listSectionHeading}>
                    Submitted Proofs for {currentCategoryObj.label} ({categoryItems.length})
                  </Text>

                  {categoryItems.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Camera size={28} color="#94A3B8" />
                      <Text style={styles.emptyTitle}>No photos submitted yet</Text>
                      <Text style={styles.emptySub}>Capture your live photo above to verify this activity.</Text>
                    </View>
                  ) : (
                    categoryItems.map((item: any) => {
                      const isApproved = item.status === 'approved';
                      const isPending = item.status === 'pending';
                      return (
                        <View key={item.id} style={styles.evidenceCard}>
                          <View style={styles.evidenceLeft}>
                            <Image
                              source={resolvePhotoSource(item.photo_url)}
                              style={styles.evidenceThumb as any}
                              resizeMode="cover"
                            />
                            <View style={styles.evidenceMeta}>
                              <Text style={styles.evidenceTitle}>{item.title}</Text>
                              <View style={styles.timeSourceRow}>
                                <Clock size={11} color="#64748B" />
                                <Text style={styles.timeSourceText}>{item.created_at}</Text>
                                <Text style={styles.dotSeparator}>•</Text>
                                <Text style={styles.timeSourceText}>Live Camera</Text>
                              </View>
                              {item.notes ? (
                                <Text style={styles.evidenceNotes}>{item.notes}</Text>
                              ) : null}

                              {/* Status Badge */}
                              <View style={styles.statusBadgeRow}>
                                <View
                                  style={[
                                    styles.statusPill,
                                    isApproved && styles.statusPillApproved,
                                    isPending && styles.statusPillPending,
                                    item.status === 'rejected' && styles.statusPillRejected,
                                  ]}
                                >
                                  {isApproved && <CheckCircle size={11} color="#234733" strokeWidth={2.6} />}
                                  {isPending && <Clock size={11} color="#DF7836" strokeWidth={2.6} />}
                                  {item.status === 'rejected' && <AlertCircle size={11} color="#DC2626" strokeWidth={2.6} />}
                                  <Text
                                    style={[
                                      styles.statusText,
                                      isApproved && styles.statusTextApproved,
                                      isPending && styles.statusTextPending,
                                      item.status === 'rejected' && styles.statusTextRejected,
                                    ]}
                                  >
                                    {isApproved ? 'Approved by Coach' : isPending ? 'Pending Review' : 'Needs Revision'}
                                  </Text>
                                </View>
                              </View>

                              {/* Coach feedback note if present */}
                              {item.coach_feedback ? (
                                <View style={styles.feedbackBox}>
                                  <Text style={styles.feedbackCoachName}>Coach Priya:</Text>
                                  <Text style={styles.feedbackText}>{item.coach_feedback}</Text>
                                </View>
                              ) : null}
                            </View>
                          </View>
                        </View>
                      );
                    })
                  )}
                </View>
              </>
            ) : (
              /* Coach Review Tab */
              <View style={styles.coachReviewSection}>
                <View style={styles.coachBanner}>
                  <Image source={images.priyaCoach} style={styles.coachReviewAvatar as any} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.coachBannerTitle}>Coach Verification Dashboard</Text>
                    <Text style={styles.coachBannerSub}>Review, approve or request revisions on member photo evidence</Text>
                  </View>
                </View>

                {allItems.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Text style={styles.emptyTitle}>No submissions to review</Text>
                  </View>
                ) : (
                  allItems.map((item: any) => {
                    const isApproved = item.status === 'approved';
                    const isPending = item.status === 'pending';
                    const isReviewing = reviewingId === item.id;

                    return (
                      <View key={item.id} style={styles.coachItemCard}>
                        <View style={styles.coachItemTop}>
                          <Image
                            source={resolvePhotoSource(item.photo_url)}
                            style={styles.coachItemPhoto as any}
                            resizeMode="cover"
                          />
                          <View style={{ flex: 1, paddingLeft: 12 }}>
                            <View style={styles.categoryBadgeRow}>
                              <View style={styles.catMiniBadge}>
                                <Text style={styles.catMiniBadgeText}>{item.category.toUpperCase()}</Text>
                              </View>
                              <View
                                style={[
                                  styles.statusPill,
                                  isApproved && styles.statusPillApproved,
                                  isPending && styles.statusPillPending,
                                  item.status === 'rejected' && styles.statusPillRejected,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.statusText,
                                    isApproved && styles.statusTextApproved,
                                    isPending && styles.statusTextPending,
                                    item.status === 'rejected' && styles.statusTextRejected,
                                  ]}
                                >
                                  {isApproved ? 'Approved' : isPending ? 'Pending' : 'Rejected'}
                                </Text>
                              </View>
                            </View>

                            <Text style={styles.coachItemTitle}>{item.title}</Text>
                            <Text style={styles.coachItemTime}>{item.created_at} • Live Camera</Text>
                            {item.notes ? (
                              <Text style={styles.coachItemNotes}>"{item.notes}"</Text>
                            ) : null}
                          </View>
                        </View>

                        {/* Coach feedback if already reviewed */}
                        {item.coach_feedback ? (
                          <View style={styles.existingFeedbackWrap}>
                            <Text style={styles.existingFeedbackTitle}>Current Coach Feedback:</Text>
                            <Text style={styles.existingFeedbackBody}>{item.coach_feedback}</Text>
                          </View>
                        ) : null}

                        {/* Coach Actions */}
                        <View style={styles.coachActionBtnRow}>
                          <TouchableOpacity
                            style={[styles.approveBtn, isApproved && styles.btnDisabled]}
                            onPress={() => handleReviewAction(item.id, 'approved')}
                            disabled={isReviewing}
                            activeOpacity={0.8}
                          >
                            <CheckCircle size={15} color="#FFFFFF" strokeWidth={2.4} />
                            <Text style={styles.approveBtnText}>
                              {isApproved ? 'Approved ✓' : 'Approve Evidence'}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.rejectBtn, item.status === 'rejected' && styles.btnDisabled]}
                            onPress={() => handleReviewAction(item.id, 'rejected')}
                            disabled={isReviewing}
                            activeOpacity={0.8}
                          >
                            <AlertCircle size={15} color="#DC2626" strokeWidth={2.4} />
                            <Text style={styles.rejectBtnText}>Request Revision</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 92, 43, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    ...(Platform.OS === 'web'
      ? ({
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 999999,
        } as any)
      : {}),
  },
  modalBox: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
    ...(Platform.OS === 'web' ? { zIndex: 1000000 } : {}),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F1',
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#173A24',
  },
  headerSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTabBar: {
    flexDirection: 'row',
    backgroundColor: '#F1F6F1',
    padding: 4,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 12,
    gap: 6,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 9,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: '#234733',
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  modeTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  categoryScrollWrap: {
    marginTop: 10,
    marginBottom: 4,
  },
  categoryChipsRow: {
    paddingHorizontal: 14,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: '#EAF5EC',
    borderColor: '#234733',
  },
  categoryChipIcon: {
    fontSize: 13,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  categoryChipTextActive: {
    color: '#234733',
    fontWeight: '700',
  },
  scrollArea: {
    paddingHorizontal: 14,
    paddingBottom: 20,
    maxHeight: 520,
  },
  uploadCard: {
    backgroundColor: '#FAFCFA',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
    marginBottom: 14,
  },
  uploadCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#173A24',
  },
  uploadCardSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 12,
  },
  liveCameraHeroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#234733',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    gap: 12,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  liveCameraHeroIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveCameraHeroTextWrap: {
    flex: 1,
  },
  liveCameraHeroTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  liveCameraHeroSub: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 11,
    marginTop: 1,
  },
  cameraNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 10,
  },
  cameraNoticeText: {
    fontSize: 11,
    color: '#92400E',
    flex: 1,
    lineHeight: 15,
  },
  retryCameraBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#DF7836',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  retryCameraBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  viewfinderBox: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  viewfinderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  viewfinderLiveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  viewfinderDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#EF4444',
  },
  viewfinderLiveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FCA5A5',
  },
  viewfinderCloseBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoWrap: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000000',
  },
  viewfinderGrid: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    bottom: 14,
  },
  cornerBracket: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#22C55E',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  viewfinderControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  viewfinderAuxBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 3,
  },
  viewfinderAuxText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  shutterBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  shutterRing: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCenter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewfinderHint: {
    fontSize: 10.5,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
  },
  sampleQuickLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 10,
    paddingVertical: 3,
  },
  sampleQuickText: {
    fontSize: 11,
    color: '#234733',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  previewContainer: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E8EFE8',
  },
  previewImageWrap: {
    width: '100%',
    height: 190,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  sourceBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  sourceBadgeConfirmed: {
    backgroundColor: '#234733',
  },
  sourceBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '600',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(220, 38, 38, 0.85)',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewActionsCard: {
    backgroundColor: '#F0F9F2',
    borderWidth: 1,
    borderColor: '#C6E8CF',
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },
  previewPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  previewPromptText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#173A24',
    flex: 1,
  },
  previewBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  retakeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DF7836',
    paddingVertical: 9,
    borderRadius: 12,
    gap: 6,
  },
  retakeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#DF7836',
  },
  confirmBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#234733',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  confirmBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  confirmedBox: {
    marginTop: 10,
  },
  confirmedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EBF2EA',
    borderWidth: 1,
    borderColor: '#CCE6D0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginBottom: 10,
  },
  confirmedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  confirmedPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#234733',
  },
  reEditLink: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  reEditText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB',
    textDecorationLine: 'underline',
  },
  inputGroup: {
    marginTop: 10,
    gap: 8,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: '#173A24',
  },
  submitEvidenceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#234733',
    paddingVertical: 11,
    borderRadius: 12,
    gap: 7,
    marginTop: 10,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitEvidenceText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  listSection: {
    marginTop: 4,
    marginBottom: 20,
  },
  listSectionHeading: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#173A24',
    marginBottom: 8,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    backgroundColor: '#F8FAF8',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  emptySub: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  evidenceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    padding: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  evidenceLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  evidenceThumb: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#F1F5F1',
  },
  evidenceMeta: {
    flex: 1,
  },
  evidenceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#173A24',
  },
  timeSourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  timeSourceText: {
    fontSize: 10.5,
    color: '#64748B',
  },
  dotSeparator: {
    fontSize: 10.5,
    color: '#94A3B8',
  },
  evidenceNotes: {
    fontSize: 11,
    color: '#475569',
    marginTop: 3,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  statusPillApproved: {
    backgroundColor: '#EBF2EA',
  },
  statusPillPending: {
    backgroundColor: '#FFFBEB',
  },
  statusPillRejected: {
    backgroundColor: '#FEF2F2',
  },
  statusText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  statusTextApproved: {
    color: '#234733',
  },
  statusTextPending: {
    color: '#DF7836',
  },
  statusTextRejected: {
    color: '#DC2626',
  },
  feedbackBox: {
    backgroundColor: '#F4F9F4',
    borderLeftWidth: 3,
    borderLeftColor: '#234733',
    padding: 6,
    borderRadius: 6,
    marginTop: 6,
  },
  feedbackCoachName: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  feedbackText: {
    fontSize: 10.5,
    color: '#173A24',
    marginTop: 1,
  },
  coachReviewSection: {
    paddingTop: 8,
    paddingBottom: 20,
  },
  coachBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF5EC',
    borderRadius: 14,
    padding: 10,
    gap: 10,
    marginBottom: 14,
  },
  coachReviewAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  coachBannerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#173A24',
  },
  coachBannerSub: {
    fontSize: 10.5,
    color: '#234733',
    marginTop: 1,
  },
  coachItemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    padding: 12,
    marginBottom: 12,
  },
  coachItemTop: {
    flexDirection: 'row',
  },
  coachItemPhoto: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  categoryBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  catMiniBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catMiniBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#475569',
  },
  coachItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#173A24',
  },
  coachItemTime: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  coachItemNotes: {
    fontSize: 11,
    color: '#334155',
    fontStyle: 'italic',
    marginTop: 3,
  },
  existingFeedbackWrap: {
    backgroundColor: '#F8FAF8',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E6E3DA',
  },
  existingFeedbackTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  existingFeedbackBody: {
    fontSize: 11,
    color: '#173A24',
    marginTop: 2,
  },
  coachActionBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  approveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#234733',
    paddingVertical: 7,
    borderRadius: 10,
    gap: 5,
  },
  approveBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingVertical: 7,
    borderRadius: 10,
    gap: 5,
  },
  rejectBtnText: {
    color: '#DC2626',
    fontSize: 11.5,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.5,
  },
});
