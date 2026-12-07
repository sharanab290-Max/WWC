import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView, TextInput, Platform, ActivityIndicator } from 'react-native';
import { X, Video, Calendar, Clock, CheckCircle2, AlertCircle, Copy, Check, RotateCcw, Trash2, Bell, BellOff, ExternalLink, Mic, MicOff, VideoOff, PhoneOff, User, MessageSquare, Sparkles, ChevronRight } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';

export const OnlineMeetingsModal = () => {
  const { activeModal, modalPayload, closeModal, meetingsData, scheduleMeeting, rescheduleMeeting, cancelMeeting, toggleMeetingReminder, joinMeetingCall, endMeetingCall } = useApp();

  const [activeTab, setActiveTab] = useState<'upcoming' | 'history' | 'schedule'>('upcoming');
  const [copiedLink, setCopiedLink] = useState(false);
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState('Schedule conflict');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Video call controls state
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callDuration, setCallDuration] = useState('08:45');

  // Schedule New Meeting form state
  const [newCoachId, setNewCoachId] = useState('coach_priya');
  const [newDateSlot, setNewDateSlot] = useState('Tomorrow, 10:00 AM');
  const [newPurpose, setNewPurpose] = useState('Weekly Nutrition & Progress Calibration');
  const [newNotes, setNewNotes] = useState('');

  // Reschedule slot selection
  const [selectedRescheduleSlot, setSelectedRescheduleSlot] = useState('Tomorrow, 02:00 PM');

  const upcomingList = meetingsData?.upcoming || [];
  const historyList = meetingsData?.history || [];

  const availableSlots = [
    'Tomorrow, 10:00 AM',
    'Tomorrow, 02:00 PM',
    'Wednesday, 11:30 AM',
    'Thursday, 04:00 PM',
    'Saturday, 10:00 AM',
  ];

  const coachesList = [
    { id: 'coach_priya', name: 'Priya Sharma', title: 'Senior Wellness Coach', avatar: images.priyaCoach },
    { id: 'coach_rahul', name: 'Rahul Verma', title: 'Fitness & Strength Coach', avatar: images.coachRahul },
    { id: 'coach_neha', name: 'Neha Patil', title: 'Nutrition Specialist', avatar: images.coachNeha },
    { id: 'coach_arjun', name: 'Arjun Desai', title: 'Lifestyle & Mindset Coach', avatar: images.coachArjun },
  ];

  const purposeOptions = [
    'Weekly Nutrition & Progress Calibration',
    'Meal Plan Adjustment & Recipe Review',
    'Workout Routine & Mobility Check',
    'Mid-Programme Goal Assessment',
    'Habit & Deep Sleep Strategy',
  ];

  const resolveCoachAvatar = (url?: string) => {
    if (!url) return images.priyaCoach;
    if (url.includes('rahul')) return images.coachRahul;
    if (url.includes('neha')) return images.coachNeha;
    if (url.includes('arjun')) return images.coachArjun;
    return images.priyaCoach;
  };

  const handleCopyLink = (url: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleConfirmReschedule = async () => {
    if (!selectedMeeting) return;
    setIsSubmitting(true);
    const parts = selectedRescheduleSlot.split(', ');
    const newDate = parts[0] || 'Tomorrow';
    const newTime = parts[1] || '02:00 PM';
    await rescheduleMeeting(selectedMeeting.id, newDate, newTime, 'Member requested change');
    setIsSubmitting(false);
    setRescheduleModalVisible(false);
    setActionNotice(`Meeting rescheduled to ${selectedRescheduleSlot}!`);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleConfirmCancel = async () => {
    if (!selectedMeeting) return;
    setIsSubmitting(true);
    await cancelMeeting(selectedMeeting.id, cancelReason);
    setIsSubmitting(false);
    setCancelModalVisible(false);
    setActionNotice('Meeting successfully cancelled.');
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleToggleReminder = async (meeting: any) => {
    const nextState = !meeting.reminder_enabled;
    await toggleMeetingReminder(meeting.id, nextState, 15);
    setActionNotice(nextState ? 'Reminder set for 15 minutes before meeting 🔔' : 'Meeting reminder disabled 🔕');
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleScheduleNew = async () => {
    setIsSubmitting(true);
    const parts = newDateSlot.split(', ');
    const dateStr = parts[0] || 'Tomorrow';
    const timeStr = parts[1] || '10:00 AM';
    await scheduleMeeting({
      coach_id: newCoachId,
      meeting_date: dateStr,
      meeting_time: timeStr,
      meeting_purpose: newPurpose,
      notes: newNotes,
      duration: '45 mins',
      reminder_minutes: 15,
    });
    setIsSubmitting(false);
    setActiveTab('upcoming');
    setActionNotice('New online meeting scheduled successfully!');
    setTimeout(() => setActionNotice(null), 3000);
  };

  // Expose global test controls
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__onlineMeetingsControls = {
        joinMeeting: (m?: any) => joinMeetingCall(m || upcomingList[0]),
        switchTab: (t: 'upcoming' | 'history' | 'schedule') => setActiveTab(t),
        openReschedule: (m?: any) => {
          setSelectedMeeting(m || upcomingList[0]);
          setRescheduleModalVisible(true);
        },
        openCancel: (m?: any) => {
          setSelectedMeeting(m || upcomingList[0]);
          setCancelModalVisible(true);
        },
        toggleReminder: (m?: any) => handleToggleReminder(m || upcomingList[0]),
        getState: () => ({
          activeModal,
          activeTab,
          upcomingCount: upcomingList.length,
          historyCount: historyList.length,
        }),
      };
    }
  }, [activeModal, activeTab, upcomingList, historyList]);

  // View 1: In-Call Interactive Video Meeting Room
  if (activeModal === 'VideoMeetingRoom') {
    const meeting = modalPayload?.meeting || upcomingList[0] || {
      coach_name: 'Priya Sharma',
      coach_title: 'Senior Wellness Coach',
      meeting_purpose: 'Weekly Nutrition & Progress Calibration',
    };

    return (
      <Modal visible={true} transparent={true} animationType="slide">
        <View style={styles.callOverlay}>
          <View style={styles.callContainer}>
            {/* Call Top Bar */}
            <View style={styles.callHeader}>
              <View style={styles.callHeaderLeft}>
                <View style={styles.liveIndicatorDot} />
                <View>
                  <Text style={styles.callTitle}>{meeting.meeting_purpose}</Text>
                  <Text style={styles.callSub}>with {meeting.coach_name} • {callDuration} / 45:00</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.callMinimizeBtn} onPress={endMeetingCall} activeOpacity={0.8}>
                <X size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Main Video View: Coach Video Feed */}
            <View style={styles.coachVideoFeed}>
              <Image source={resolveCoachAvatar(meeting.coach_avatar)} style={styles.coachFeedImage as any} resizeMode="cover" />
              <View style={styles.coachSpeakingOverlay}>
                <View style={styles.audioWavePulse} />
                <Text style={styles.coachSpeakingText}>{meeting.coach_name} (Speaking...)</Text>
              </View>

              {/* Picture-in-Picture Member Video */}
              <View style={styles.memberPipWrap}>
                {isVideoOff ? (
                  <View style={styles.pipVideoOff}>
                    <User size={22} color="#94A3B8" />
                    <Text style={styles.pipVideoOffText}>Camera Off</Text>
                  </View>
                ) : (
                  <Image source={images.userAvatar} style={styles.memberPipImage as any} />
                )}
                <View style={styles.pipLabel}>
                  <Text style={styles.pipLabelText}>You {isMuted ? '🔇' : ''}</Text>
                </View>
              </View>
            </View>

            {/* Bottom Call Control Bar */}
            <View style={styles.callControlsRow}>
              {/* Mute Toggle */}
              <TouchableOpacity
                style={[styles.callControlBtn, isMuted && styles.callControlBtnActive]}
                onPress={() => setIsMuted(!isMuted)}
                activeOpacity={0.8}
              >
                {isMuted ? <MicOff size={20} color="#DC2626" /> : <Mic size={20} color="#FFFFFF" />}
                <Text style={styles.callControlLabel}>{isMuted ? 'Unmute' : 'Mute'}</Text>
              </TouchableOpacity>

              {/* Video Toggle */}
              <TouchableOpacity
                style={[styles.callControlBtn, isVideoOff && styles.callControlBtnActive]}
                onPress={() => setIsVideoOff(!isVideoOff)}
                activeOpacity={0.8}
              >
                {isVideoOff ? <VideoOff size={20} color="#DC2626" /> : <Video size={20} color="#FFFFFF" />}
                <Text style={styles.callControlLabel}>{isVideoOff ? 'Start Video' : 'Stop Video'}</Text>
              </TouchableOpacity>

              {/* End Meeting Button */}
              <TouchableOpacity
                style={styles.endCallBtn}
                onPress={endMeetingCall}
                activeOpacity={0.85}
              >
                <PhoneOff size={22} color="#FFFFFF" />
                <Text style={styles.endCallLabel}>Leave Room</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  // View 2: Online Meetings Hub Modal
  if (activeModal !== 'OnlineMeetings') return null;

  return (
    <Modal visible={true} transparent={true} animationType="fade" onRequestClose={closeModal}>
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconCircle}>
                <Video size={18} color="#FFFFFF" strokeWidth={2.4} />
              </View>
              <View>
                <Text style={styles.headerTitle}>Online Meetings</Text>
                <Text style={styles.headerSub}>Live 1-on-1 consultations with your wellness coach</Text>
              </View>
            </View>

            <TouchableOpacity onPress={closeModal} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={18} color="#475569" />
            </TouchableOpacity>
          </View>

          {/* Action Notice Toast */}
          {actionNotice && (
            <View style={styles.toastNotice}>
              <CheckCircle2 size={14} color="#234733" />
              <Text style={styles.toastNoticeText}>{actionNotice}</Text>
            </View>
          )}

          {/* Meeting Notification Reminders Banner */}
          <View style={styles.reminderBanner}>
            <View style={styles.reminderBannerLeft}>
              <Bell size={15} color="#234733" />
              <Text style={styles.reminderBannerText}>
                Meeting Reminders: <Text style={{ fontWeight: '800' }}>Active (15m before call)</Text>
              </Text>
            </View>
            <View style={styles.notificationDot} />
          </View>

          {/* Navigation Tabs */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'upcoming' && styles.tabBtnActive]}
              onPress={() => setActiveTab('upcoming')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabBtnText, activeTab === 'upcoming' && styles.tabBtnTextActive]}>
                Upcoming ({upcomingList.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'history' && styles.tabBtnActive]}
              onPress={() => setActiveTab('history')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabBtnText, activeTab === 'history' && styles.tabBtnTextActive]}>
                Meeting History ({historyList.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'schedule' && styles.tabBtnActive]}
              onPress={() => setActiveTab('schedule')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabBtnText, activeTab === 'schedule' && styles.tabBtnTextActive]}>
                + Schedule
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
            {/* TAB 1: Upcoming Meetings */}
            {activeTab === 'upcoming' && (
              <View style={styles.tabContent}>
                {upcomingList.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Calendar size={32} color="#94A3B8" />
                    <Text style={styles.emptyTitle}>No upcoming online meetings</Text>
                    <Text style={styles.emptySub}>Book a 1-on-1 video consultation with your wellness coach below.</Text>
                    <TouchableOpacity
                      style={styles.emptyCtaBtn}
                      onPress={() => setActiveTab('schedule')}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.emptyCtaText}>Schedule Online Meeting</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  upcomingList.map((m: any) => (
                    <View key={m.id} style={styles.meetingCard}>
                      {/* Meeting Header */}
                      <View style={styles.meetingCardTop}>
                        <Image source={resolveCoachAvatar(m.coach_avatar)} style={styles.coachAvatar as any} />
                        <View style={{ flex: 1, paddingLeft: 12 }}>
                          <View style={styles.meetingStatusRow}>
                            <View style={styles.scheduledPill}>
                              <View style={styles.liveGreenDot} />
                              <Text style={styles.scheduledPillText}>{m.status}</Text>
                            </View>

                            <TouchableOpacity
                              style={styles.reminderToggleBtn}
                              onPress={() => handleToggleReminder(m)}
                              activeOpacity={0.7}
                            >
                              {m.reminder_enabled ? (
                                <Bell size={12} color="#234733" />
                              ) : (
                                <BellOff size={12} color="#94A3B8" />
                              )}
                              <Text style={[styles.reminderToggleText, !m.reminder_enabled && { color: '#94A3B8' }]}>
                                {m.reminder_enabled ? '15m reminder on' : 'Reminder off'}
                              </Text>
                            </TouchableOpacity>
                          </View>

                          <Text style={styles.coachName}>{m.coach_name}</Text>
                          <Text style={styles.coachTitle}>{m.coach_title}</Text>
                        </View>
                      </View>

                      {/* Purpose & Schedule Details */}
                      <View style={styles.meetingDetailsBox}>
                        <View style={styles.detailRow}>
                          <Calendar size={14} color="#234733" />
                          <Text style={styles.detailDateText}>{m.meeting_date} • {m.meeting_time}</Text>
                          <Text style={styles.detailDurationText}>({m.duration || '45 mins'})</Text>
                        </View>

                        <View style={styles.purposeRow}>
                          <Sparkles size={14} color="#0D9488" />
                          <Text style={styles.purposeText}>{m.meeting_purpose}</Text>
                        </View>

                        {m.notes ? (
                          <View style={styles.notesRow}>
                            <Text style={styles.notesLabel}>Preparation Notes:</Text>
                            <Text style={styles.notesText}>{m.notes}</Text>
                          </View>
                        ) : null}

                        {/* Video Meeting Link Box */}
                        <View style={styles.linkBox}>
                          <View style={styles.linkLeft}>
                            <Video size={13} color="#2563EB" />
                            <Text style={styles.linkUrlText} numberOfLines={1}>
                              {m.meeting_url || 'https://meet.wellbeing.app/coach-priya-wellness'}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={styles.copyBtn}
                            onPress={() => handleCopyLink(m.meeting_url || 'https://meet.wellbeing.app/coach-priya-wellness')}
                            activeOpacity={0.7}
                          >
                            {copiedLink ? (
                              <>
                                <Check size={12} color="#234733" />
                                <Text style={[styles.copyBtnText, { color: '#234733' }]}>Copied!</Text>
                              </>
                            ) : (
                              <>
                                <Copy size={12} color="#2563EB" />
                                <Text style={styles.copyBtnText}>Copy Link</Text>
                              </>
                            )}
                          </TouchableOpacity>
                        </View>
                      </View>

                      {/* Main Action Buttons */}
                      <View style={styles.meetingActions}>
                        <TouchableOpacity
                          style={styles.joinMeetingBtn}
                          onPress={() => joinMeetingCall(m)}
                          activeOpacity={0.85}
                        >
                          <Video size={17} color="#FFFFFF" strokeWidth={2.4} />
                          <Text style={styles.joinMeetingText}>Join Video Meeting</Text>
                        </TouchableOpacity>

                        <View style={styles.secondaryActionsRow}>
                          <TouchableOpacity
                            style={styles.rescheduleBtn}
                            onPress={() => {
                              setSelectedMeeting(m);
                              setRescheduleModalVisible(true);
                            }}
                            activeOpacity={0.8}
                          >
                            <RotateCcw size={14} color="#DF7836" />
                            <Text style={styles.rescheduleBtnText}>Reschedule</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => {
                              setSelectedMeeting(m);
                              setCancelModalVisible(true);
                            }}
                            activeOpacity={0.8}
                          >
                            <Trash2 size={14} color="#DC2626" />
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TAB 2: Meeting History & Completed Sessions */}
            {activeTab === 'history' && (
              <View style={styles.tabContent}>
                {historyList.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Clock size={32} color="#94A3B8" />
                    <Text style={styles.emptyTitle}>No past meeting history</Text>
                    <Text style={styles.emptySub}>Your completed consultations and coach notes will appear here.</Text>
                  </View>
                ) : (
                  historyList.map((h: any) => (
                    <View key={h.id} style={styles.historyCard}>
                      <View style={styles.historyTop}>
                        <Image source={resolveCoachAvatar(h.coach_avatar)} style={styles.historyAvatar as any} />
                        <View style={{ flex: 1, paddingLeft: 10 }}>
                          <View style={styles.historyStatusRow}>
                            <Text style={styles.historyDate}>{h.meeting_date} • {h.meeting_time}</Text>
                            <View style={[styles.historyStatusPill, h.status === 'Completed' && styles.historyStatusCompleted]}>
                              <CheckCircle2 size={10} color="#234733" strokeWidth={2.6} />
                              <Text style={styles.historyStatusText}>{h.status}</Text>
                            </View>
                          </View>
                          <Text style={styles.historyCoachName}>{h.coach_name} • {h.coach_title}</Text>
                          <Text style={styles.historyPurpose}>{h.meeting_purpose}</Text>
                        </View>
                      </View>

                      {/* Coach session notes */}
                      {h.coach_notes ? (
                        <View style={styles.coachNotesBox}>
                          <Text style={styles.coachNotesHeader}>Coach Session Summary:</Text>
                          <Text style={styles.coachNotesBody}>{h.coach_notes}</Text>
                        </View>
                      ) : null}
                    </View>
                  ))
                )}
              </View>
            )}

            {/* TAB 3: Schedule New Meeting */}
            {activeTab === 'schedule' && (
              <View style={styles.tabContent}>
                <View style={styles.scheduleFormCard}>
                  <Text style={styles.formSectionTitle}>1. Select Your Wellness Coach</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.coachChipsRow}>
                    {coachesList.map((c) => {
                      const isSelected = newCoachId === c.id;
                      return (
                        <TouchableOpacity
                          key={c.id}
                          style={[styles.coachChip, isSelected && styles.coachChipActive]}
                          onPress={() => setNewCoachId(c.id)}
                          activeOpacity={0.8}
                        >
                          <Image source={c.avatar} style={styles.coachChipAvatar as any} />
                          <View>
                            <Text style={[styles.coachChipName, isSelected && styles.coachChipNameActive]}>{c.name}</Text>
                            <Text style={styles.coachChipTitle}>{c.title}</Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <Text style={styles.formSectionTitle}>2. Choose Date & Time Slot</Text>
                  <View style={styles.slotsGrid}>
                    {availableSlots.map((slot) => {
                      const isSelected = newDateSlot === slot;
                      return (
                        <TouchableOpacity
                          key={slot}
                          style={[styles.slotChip, isSelected && styles.slotChipActive]}
                          onPress={() => setNewDateSlot(slot)}
                          activeOpacity={0.8}
                        >
                          <Clock size={12} color={isSelected ? '#234733' : '#64748B'} />
                          <Text style={[styles.slotChipText, isSelected && styles.slotChipTextActive]}>{slot}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.formSectionTitle}>3. Meeting Purpose / Focus</Text>
                  <View style={styles.purposeChipsWrap}>
                    {purposeOptions.map((purp) => {
                      const isSelected = newPurpose === purp;
                      return (
                        <TouchableOpacity
                          key={purp}
                          style={[styles.purpChip, isSelected && styles.purpChipActive]}
                          onPress={() => setNewPurpose(purp)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.purpChipText, isSelected && styles.purpChipTextActive]}>{purp}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.formSectionTitle}>4. Notes or Questions for Coach (Optional)</Text>
                  <TextInput
                    style={styles.notesInput}
                    placeholder="e.g. Focus on plateau breakthrough, review dinner meal photos..."
                    placeholderTextColor="#94A3B8"
                    value={newNotes}
                    onChangeText={setNewNotes}
                    multiline
                  />

                  <TouchableOpacity
                    style={[styles.confirmScheduleBtn, isSubmitting && styles.btnDisabled]}
                    onPress={handleScheduleNew}
                    disabled={isSubmitting}
                    activeOpacity={0.85}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Video size={16} color="#FFFFFF" strokeWidth={2.4} />
                        <Text style={styles.confirmScheduleText}>Confirm & Book Online Meeting</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Sub-Modal: Reschedule */}
          {rescheduleModalVisible && (
            <View style={styles.subModalOverlay}>
              <View style={styles.subModalBox}>
                <View style={styles.subModalHeader}>
                  <Text style={styles.subModalTitle}>Reschedule Online Meeting</Text>
                  <TouchableOpacity onPress={() => setRescheduleModalVisible(false)}>
                    <X size={18} color="#475569" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.subModalSub}>
                  Select a new available consultation time with {selectedMeeting?.coach_name || 'Coach Priya'}:
                </Text>

                <View style={styles.slotsGrid}>
                  {availableSlots.map((slot) => {
                    const isSelected = selectedRescheduleSlot === slot;
                    return (
                      <TouchableOpacity
                        key={slot}
                        style={[styles.slotChip, isSelected && styles.slotChipActive]}
                        onPress={() => setSelectedRescheduleSlot(slot)}
                        activeOpacity={0.8}
                      >
                        <Clock size={12} color={isSelected ? '#234733' : '#64748B'} />
                        <Text style={[styles.slotChipText, isSelected && styles.slotChipTextActive]}>{slot}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.subModalBtnRow}>
                  <TouchableOpacity
                    style={styles.subModalCancelBtn}
                    onPress={() => setRescheduleModalVisible(false)}
                  >
                    <Text style={styles.subModalCancelText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.subModalSaveBtn, isSubmitting && styles.btnDisabled]}
                    onPress={handleConfirmReschedule}
                    disabled={isSubmitting}
                  >
                    <Text style={styles.subModalSaveText}>Confirm Reschedule</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* Sub-Modal: Cancel */}
          {cancelModalVisible && (
            <View style={styles.subModalOverlay}>
              <View style={styles.subModalBox}>
                <View style={styles.subModalHeader}>
                  <Text style={[styles.subModalTitle, { color: '#DC2626' }]}>Cancel Online Meeting</Text>
                  <TouchableOpacity onPress={() => setCancelModalVisible(false)}>
                    <X size={18} color="#475569" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.subModalSub}>
                  Are you sure you want to cancel your session with {selectedMeeting?.coach_name || 'your coach'}?
                </Text>

                <Text style={styles.formSectionTitle}>Reason for Cancellation:</Text>
                <TextInput
                  style={styles.notesInput}
                  value={cancelReason}
                  onChangeText={setCancelReason}
                  placeholder="e.g. Schedule conflict, feeling unwell..."
                  placeholderTextColor="#94A3B8"
                />

                <View style={styles.subModalBtnRow}>
                  <TouchableOpacity
                    style={styles.subModalCancelBtn}
                    onPress={() => setCancelModalVisible(false)}
                  >
                    <Text style={styles.subModalCancelText}>Keep Meeting</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.subModalDeleteBtn, isSubmitting && styles.btnDisabled]}
                    onPress={handleConfirmCancel}
                    disabled={isSubmitting}
                  >
                    <Text style={styles.subModalDeleteText}>Cancel Meeting</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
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
    position: 'relative',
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
  toastNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#CCE6D0',
  },
  toastNoticeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#234733',
  },
  reminderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    marginHorizontal: 14,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  reminderBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  reminderBannerText: {
    fontSize: 11.5,
    color: '#334155',
  },
  notificationDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#234733',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#F1F6F1',
    padding: 4,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 12,
    gap: 6,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
  },
  tabBtnActive: {
    backgroundColor: '#234733',
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  scrollArea: {
    paddingHorizontal: 14,
    paddingBottom: 20,
    maxHeight: 520,
  },
  tabContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    backgroundColor: '#F8FAF8',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 8,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  emptySub: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  emptyCtaBtn: {
    backgroundColor: '#234733',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 6,
  },
  emptyCtaText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  meetingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D4EAD7',
    padding: 14,
    marginBottom: 12,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  meetingCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F1',
    paddingBottom: 10,
    marginBottom: 10,
  },
  coachAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#234733',
  },
  meetingStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  scheduledPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EBF2EA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  liveGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#234733',
  },
  scheduledPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#234733',
  },
  reminderToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  reminderToggleText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#234733',
  },
  coachName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#173A24',
  },
  coachTitle: {
    fontSize: 11,
    color: '#64748B',
  },
  meetingDetailsBox: {
    backgroundColor: '#F9FCF9',
    borderRadius: 12,
    padding: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E8EFE8',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailDateText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#173A24',
  },
  detailDurationText: {
    fontSize: 11.5,
    color: '#64748B',
  },
  purposeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  purposeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D9488',
  },
  notesRow: {
    borderTopWidth: 1,
    borderTopColor: '#EEF3EE',
    paddingTop: 6,
  },
  notesLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  notesText: {
    fontSize: 11,
    color: '#334155',
    marginTop: 2,
    fontStyle: 'italic',
  },
  linkBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 2,
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  linkUrlText: {
    fontSize: 11,
    color: '#1D4ED8',
    fontWeight: '600',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#93C5FD',
  },
  copyBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
  },
  meetingActions: {
    marginTop: 12,
    gap: 8,
  },
  joinMeetingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#234733',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#234733',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  joinMeetingText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rescheduleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 5,
  },
  rescheduleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#DF7836',
  },
  cancelBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 5,
  },
  cancelBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#DC2626',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    padding: 12,
    marginBottom: 10,
  },
  historyTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  historyStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#173A24',
  },
  historyStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  historyStatusCompleted: {
    backgroundColor: '#EBF2EA',
  },
  historyStatusText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#234733',
  },
  historyCoachName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginTop: 1,
  },
  historyPurpose: {
    fontSize: 11,
    color: '#0D9488',
    fontWeight: '600',
    marginTop: 1,
  },
  coachNotesBox: {
    backgroundColor: '#F8FAF8',
    borderLeftWidth: 3,
    borderLeftColor: '#234733',
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
  },
  coachNotesHeader: {
    fontSize: 10,
    fontWeight: '700',
    color: '#234733',
  },
  coachNotesBody: {
    fontSize: 11,
    color: '#173A24',
    marginTop: 2,
    lineHeight: 15,
  },
  scheduleFormCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    padding: 14,
    gap: 12,
  },
  formSectionTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#173A24',
  },
  coachChipsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  coachChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  coachChipActive: {
    backgroundColor: '#EBF2EA',
    borderColor: '#234733',
  },
  coachChipAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  coachChipName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  coachChipNameActive: {
    color: '#234733',
  },
  coachChipTitle: {
    fontSize: 10,
    color: '#64748B',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  slotChipActive: {
    backgroundColor: '#EBF2EA',
    borderColor: '#234733',
  },
  slotChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
  },
  slotChipTextActive: {
    color: '#234733',
    fontWeight: '700',
  },
  purposeChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  purpChip: {
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#E6E3DA',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
  },
  purpChipActive: {
    backgroundColor: '#CCFBF1',
    borderColor: '#0D9488',
  },
  purpChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  purpChipTextActive: {
    color: '#0F766E',
    fontWeight: '700',
  },
  notesInput: {
    backgroundColor: '#F8FAF8',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: '#173A24',
    minHeight: 50,
  },
  confirmScheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#234733',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    marginTop: 4,
  },
  confirmScheduleText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  subModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    zIndex: 1000001,
  },
  subModalBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  subModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subModalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#173A24',
  },
  subModalSub: {
    fontSize: 11.5,
    color: '#64748B',
  },
  subModalBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  subModalCancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F1',
    paddingVertical: 9,
    borderRadius: 10,
  },
  subModalCancelText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  subModalSaveBtn: {
    flex: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#234733',
    paddingVertical: 9,
    borderRadius: 10,
  },
  subModalSaveText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subModalDeleteBtn: {
    flex: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 9,
    borderRadius: 10,
  },
  subModalDeleteText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  callOverlay: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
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
  callContainer: {
    width: '100%',
    maxWidth: 480,
    height: '100%',
    backgroundColor: '#0B1120',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 16,
    position: 'relative',
  },
  callHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  callHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  liveIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  callTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  callSub: {
    fontSize: 10.5,
    color: '#94A3B8',
  },
  callMinimizeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachVideoFeed: {
    flex: 1,
    marginVertical: 14,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  coachFeedImage: {
    width: '100%',
    height: '100%',
  },
  coachSpeakingOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  audioWavePulse: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#22C55E',
  },
  coachSpeakingText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  memberPipWrap: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 90,
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#0F172A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  memberPipImage: {
    width: '100%',
    height: '100%',
  },
  pipVideoOff: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    gap: 4,
  },
  pipVideoOffText: {
    fontSize: 9,
    color: '#94A3B8',
  },
  pipLabel: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  pipLabelText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '700',
  },
  callControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  callControlBtn: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  callControlBtnActive: {
    backgroundColor: 'rgba(220, 38, 38, 0.2)',
    borderRadius: 10,
  },
  callControlLabel: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '600',
  },
  endCallBtn: {
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DC2626',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 14,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  endCallLabel: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },
});
