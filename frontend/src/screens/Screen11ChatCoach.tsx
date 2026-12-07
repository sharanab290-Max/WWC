import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ScrollView } from 'react-native';
import { ChevronRight, Phone, Video, Send, Paperclip, CheckCheck, Sparkles, Check } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { images } from '../theme/images';
import { useApp } from '../context/AppContext';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Header } from '../components/Header';
import { getGoalData } from '../data/wellnessGoalsData';

const getDefaultMessages = (userName: string = '', goalName: string = 'wellness') => [
  {
    id: 'msg_1',
    sender: 'user',
    message: `Hi Coach, I've completed today's ${goalName} protocol. Is this meal okay for dinner?`,
    created_at: '10:24 AM',
  },
  {
    id: 'msg_2',
    sender: 'coach',
    message: `Hi ${userName || 'there'}! 👋\nYes, your dinner looks good.\nIt's balanced and supports your\n${goalName.toLowerCase()} goal. Keep it up! 💪`,
    recommendation_card: {
      title: `${goalName} Recommendations`,
      subtitle: 'Nutrient-rich • Goal aligned',
      action: 'View Protocol',
    },
    created_at: '10:28 AM',
  },
  {
    id: 'msg_3',
    sender: 'user',
    message: 'Great, Thank you! 😊',
    created_at: '10:30 AM',
  },
];

export const Screen11ChatCoach = () => {
  const { navigateTo, chatMessages, sendChat, openModal, quickSuggestions: contextSuggestions, user, activeGoalId, userGoals } = useApp();
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<any>(null);

  const activeGoal = getGoalData(activeGoalId || (userGoals && userGoals[0]) || 'goal_weight');

  const fallbackSuggestions = [
    `Tips for ${activeGoal.name.toLowerCase()} today?`,
    `Is my meal balanced for ${activeGoal.name.toLowerCase()}?`,
    'How much water should I drink today?',
    'What should I eat before my workout?',
    'Tips for better recovery tonight?',
  ];

  const quickSuggestions = (contextSuggestions && contextSuggestions.length > 0) ? contextSuggestions : fallbackSuggestions;
  const activeMessages = chatMessages && chatMessages.length > 0 ? chatMessages : getDefaultMessages(user?.name, activeGoal.name);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;
    setInputText('');
    setLoading(true);
    await sendChat(text);
    setLoading(false);
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  return (
    <ScreenWrapper scrollable={false} showBottomNav={true} hideFloatingNav={true}>
      <Header
        title="Chat with Coach"
        subtitle="Get personalised guidance, diet tips and workout support."
        showBack={true}
        centerTitle={true}
        onBack={() => navigateTo('Screen12CoachSupport')}
      />

      <View style={styles.container}>
        {/* Coach Header Profile Card */}
        <View style={styles.coachCard}>
          <View style={styles.coachLeft}>
            <View style={styles.avatarBox}>
              <Image
                source={images.priyaCoach}
                style={styles.avatar}
                resizeMode="cover"
              />
            </View>

            <View style={styles.coachMeta}>
              <View style={styles.nameRow}>
                <Text style={styles.coachName}>{activeGoal.coachName}</Text>
                <View style={styles.verifiedCircle}>
                  <Check size={9} color="#FFFFFF" strokeWidth={3.5} />
                </View>
              </View>
              <Text style={styles.coachRole}>{activeGoal.coachTitle}</Text>

              {/* Tags Row */}
              <View style={styles.tagsRow}>
                <View style={[styles.tag, { backgroundColor: activeGoal.bg, borderColor: activeGoal.cardBorder }]}>
                  <Text style={[styles.tagTextGreen, { color: activeGoal.accentColor }]}>{activeGoal.name}</Text>
                </View>
                <View style={[styles.tag, styles.tagPurple]}>
                  <Text style={styles.tagTextPurple}>Protocols</Text>
                </View>
              </View>

              {/* Online status */}
              <View style={styles.onlineRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>
          </View>

          {/* Action icons */}
          <View style={styles.coachActions}>
            <TouchableOpacity
              style={styles.actionIconBtn}
              onPress={() => openModal('BookCoach', { name: 'Priya Sharma' })}
              activeOpacity={0.7}
            >
              <Phone size={16} color="#234733" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionIconBtn}
              onPress={() => openModal('BookCoach', { name: 'Priya Sharma' })}
              activeOpacity={0.7}
            >
              <Video size={16} color="#234733" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Divider */}
        <View style={styles.dateDividerRow}>
          <View style={styles.dividerLine} />
          <View style={styles.datePill}>
            <Text style={styles.dateText}>Today</Text>
          </View>
          <View style={styles.dividerLine} />
        </View>

        {/* Messages Scroll Area */}
        <ScrollView
          ref={scrollRef}
          style={styles.messagesScroll}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {activeMessages.map((msg, idx) => {
            const isUser = msg.sender === 'user';
            return (
              <View
                key={idx}
                style={[
                  styles.messageRow,
                  isUser ? styles.messageRowUser : styles.messageRowCoach,
                ]}
              >
                {!isUser && (
                  <Image
                    source={images.priyaCoach}
                    style={styles.miniAvatar}
                    resizeMode="cover"
                  />
                )}

                <View style={{ maxWidth: '82%' }}>
                  <View
                    style={[
                      styles.bubble,
                      isUser ? styles.bubbleUser : styles.bubbleCoach,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        isUser ? styles.messageTextUser : styles.messageTextCoach,
                      ]}
                    >
                      {msg.message}
                    </Text>

                    {/* Recommendation Card */}
                    {msg.recommendation_card && (
                      <TouchableOpacity
                        style={styles.recCard}
                        onPress={() => {
                          const action = msg.recommendation_card?.action || '';
                          if (action === 'Start Routine') {
                            navigateTo('Screen10DailyChecklist');
                          } else if (action === 'Log Water') {
                            openModal('LogWater');
                          } else {
                            navigateTo('Screen17UploadMeals');
                          }
                        }}
                        activeOpacity={0.85}
                      >
                        <Image
                          source={images.recDinnerBowl}
                          style={styles.recThumb}
                          resizeMode="cover"
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.recTitle}>{msg.recommendation_card.title}</Text>
                          <Text style={styles.recSub}>{msg.recommendation_card.subtitle}</Text>
                        </View>
                        <ChevronRight size={18} color="#64748B" />
                      </TouchableOpacity>
                    )}

                    <View style={styles.timeRow}>
                      <Text
                        style={[
                          styles.timeText,
                          isUser ? styles.timeTextUser : styles.timeTextCoach,
                        ]}
                      >
                        {msg.created_at || '10:24 AM'}
                      </Text>
                      {isUser && <CheckCheck size={14} color="#234733" strokeWidth={2.5} />}
                    </View>
                  </View>
                </View>
              </View>
            );
          })}

          {loading && (
            <View style={styles.typingBox}>
              <Sparkles size={14} color="#234733" />
              <Text style={styles.typingText}>Coach Priya is typing...</Text>
            </View>
          )}
        </ScrollView>

        {/* Suggested Messages Bar */}
        <View style={styles.suggestionsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionsContent}
          >
            {quickSuggestions.map((suggestion, sIdx) => (
              <TouchableOpacity
                key={sIdx}
                style={styles.suggestionChip}
                onPress={() => handleSend(suggestion)}
                activeOpacity={0.7}
                disabled={loading}
              >
                <Sparkles size={11} color="#234733" />
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity
            style={styles.clipBtn}
            onPress={() => navigateTo('Screen17UploadMeals')}
            activeOpacity={0.7}
          >
            <Paperclip size={20} color="#64748B" />
          </TouchableOpacity>

          <TextInput
            style={styles.chatInput}
            placeholder="Type a message..."
            placeholderTextColor="#94A3B8"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSend()}
          />

          <TouchableOpacity
            style={[styles.sendBtn, !inputText.trim() && { opacity: 0.7 }]}
            onPress={() => handleSend()}
            disabled={!inputText.trim() || loading}
            activeOpacity={0.8}
          >
            <Send size={15} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingBottom: 4,
    width: '100%',
    alignSelf: 'center',
  },
  coachCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E8EFE8',
    marginBottom: 4,
    shadowColor: '#193626',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  coachLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatarBox: {
    position: 'relative',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E8F5E9',
  },
  coachMeta: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  coachName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#173A24',
  },
  verifiedCircle: {
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachRole: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 0.5,
    marginBottom: 2.5,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 2.5,
  },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    borderWidth: 1,
  },
  tagGreen: {
    backgroundColor: '#EBF2EA',
    borderColor: '#CBE8CE',
  },
  tagTextGreen: {
    fontSize: 9,
    fontWeight: '700',
    color: '#234733',
  },
  tagPurple: {
    backgroundColor: '#F3EEFF',
    borderColor: '#E2D4FF',
  },
  tagTextPurple: {
    fontSize: 9,
    fontWeight: '700',
    color: '#7C3AED',
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  onlineText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
  },
  coachActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5EBE5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  dateDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
    gap: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E6EFE6',
  },
  datePill: {
    backgroundColor: '#EEF4EE',
    paddingHorizontal: 10,
    paddingVertical: 1.5,
    borderRadius: 10,
  },
  dateText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 2,
    gap: 6,
  },
  messageRow: {
    flexDirection: 'row',
    marginVertical: 1,
    alignItems: 'flex-end',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowCoach: {
    justifyContent: 'flex-start',
    gap: 6,
  },
  miniAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginBottom: 3,
  },
  bubble: {
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  bubbleUser: {
    backgroundColor: '#DCF8E5',
    borderBottomRightRadius: 3,
  },
  bubbleCoach: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 3,
    borderWidth: 1,
    borderColor: '#E5EBE5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  messageText: {
    fontSize: 12,
    lineHeight: 16.5,
  },
  messageTextUser: {
    color: '#173A24',
    fontWeight: '500',
  },
  messageTextCoach: {
    color: '#173A24',
    fontWeight: '400',
  },
  recCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 6,
    marginTop: 5,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  recThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  recTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#173A24',
  },
  recSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 2,
    gap: 3,
  },
  timeText: {
    fontSize: 9,
  },
  timeTextUser: {
    color: '#234733',
    fontWeight: '600',
  },
  timeTextCoach: {
    color: '#64748B',
  },
  typingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 3,
  },
  typingText: {
    fontSize: 11,
    color: '#234733',
    fontStyle: 'italic',
  },
  suggestionsContainer: {
    paddingVertical: 3,
  },
  suggestionsContent: {
    gap: 6,
    paddingHorizontal: 2,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D4EAD4',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 14,
    gap: 5,
  },
  suggestionText: {
    fontSize: 11,
    color: '#173A24',
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#E6E3DA',
    gap: 8,
    marginTop: 3,
    marginBottom: 3,
  },
  clipBtn: {
    padding: 4,
  },
  chatInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#173A24',
    paddingVertical: 3,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#234733',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
