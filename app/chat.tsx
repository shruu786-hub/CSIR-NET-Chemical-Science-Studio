import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOWS, SPACING } from '@/constants/theme';
import { askGemini, ChatMessage } from '@/utils/geminiChat';

const SUGGESTIONS = [
  'Explain the selection rules for IR spectroscopy',
  'How do I solve a first-order kinetics problem?',
  'Help me understand crystal field splitting',
];

export default function ChatScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const dockWidth = Math.min(420, Math.max(0, width - 24));
  const dockHeight = Math.min(620, height * 0.78);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, sending, error]);

  const sendMessage = async (text = input) => {
    const question = text.trim();
    if (!question || sending) return;

    const userMessage: ChatMessage = { role: 'user', text: question };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setError('');
    setSending(true);

    try {
      const answer = await askGemini(updatedMessages);
      setMessages([...updatedMessages, { role: 'assistant', text: answer }]);
    } catch (requestError) {
      setMessages(messages);
      setInput(question);
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to reach Gemini. Check your connection and try again.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.overlay}>
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'right', 'bottom', 'left']}
      >
        <KeyboardAvoidingView
          style={[styles.dockArea, isMaximized && styles.maximizedArea]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
        >
          <View
            style={[
              styles.window,
              isMaximized
                ? styles.maximizedWindow
                : {
                    width: dockWidth,
                    height: dockHeight,
                    marginRight: width > 600 ? SPACING.lg : SPACING.sm,
                    marginBottom: SPACING.sm,
                  },
            ]}
          >
            <View style={styles.topBar}>
              <View style={styles.aiBadge}>
                <Ionicons name="sparkles" size={16} color={COLORS.cyanLight} />
              </View>
              <View style={styles.heading}>
                <Text style={styles.title}>Study assistant</Text>
                <Text style={styles.subtitle}>Gemini • CSIR NET Chemical Sciences</Text>
              </View>
              <Pressable
                onPress={() => setIsMaximized((maximized) => !maximized)}
                style={styles.headerButton}
                accessibilityRole="button"
                accessibilityLabel={isMaximized ? 'Restore chat' : 'Maximize chat'}
              >
                <Ionicons
                  name={isMaximized ? 'contract-outline' : 'expand-outline'}
                  size={18}
                  color={COLORS.textPrimary}
                />
              </Pressable>
              <Pressable
                onPress={() => router.back()}
                style={styles.headerButton}
                accessibilityRole="button"
                accessibilityLabel="Close chat"
              >
                <Ionicons name="close" size={20} color={COLORS.textPrimary} />
              </Pressable>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.messages}
              contentContainerStyle={styles.messageContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {messages.length === 0 ? (
                <View style={styles.welcome}>
                  <View style={styles.welcomeIcon}>
                    <Ionicons name="chatbubbles" size={28} color={COLORS.cyanLight} />
                  </View>
                  <Text style={styles.welcomeTitle}>What are you studying today?</Text>
                  <Text style={styles.welcomeText}>
                    Ask a chemistry question, get a concept explained, or work through an exam
                    problem step by step.
                  </Text>
                  <View style={styles.suggestions}>
                    {SUGGESTIONS.map((suggestion) => (
                      <Pressable
                        key={suggestion}
                        onPress={() => void sendMessage(suggestion)}
                        style={({ pressed }) => [
                          styles.suggestion,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.suggestionText}>{suggestion}</Text>
                        <Ionicons name="arrow-up-outline" size={15} color={COLORS.cyanLight} />
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : (
                messages.map((message, index) => (
                  <View
                    key={`${index}-${message.role}`}
                    style={[
                      styles.messageRow,
                      message.role === 'user' ? styles.userRow : styles.assistantRow,
                    ]}
                  >
                    {message.role === 'assistant' ? (
                      <View style={styles.messageIcon}>
                        <Ionicons name="sparkles" size={13} color={COLORS.cyanLight} />
                      </View>
                    ) : null}
                    <View
                      style={[
                        styles.bubble,
                        message.role === 'user' ? styles.userBubble : styles.assistantBubble,
                      ]}
                    >
                      <Text style={styles.messageText}>{message.text}</Text>
                    </View>
                  </View>
                ))
              )}

              {sending ? (
                <View style={[styles.messageRow, styles.assistantRow]}>
                  <View style={styles.messageIcon}>
                    <Ionicons name="sparkles" size={13} color={COLORS.cyanLight} />
                  </View>
                  <View style={[styles.bubble, styles.assistantBubble, styles.loadingBubble]}>
                    <ActivityIndicator size="small" color={COLORS.cyanLight} />
                    <Text style={styles.loadingText}>Thinking…</Text>
                  </View>
                </View>
              ) : null}

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle-outline" size={17} color={COLORS.incorrectLight} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.composerArea}>
              <View style={styles.composer}>
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder="Ask a chemistry question..."
                  placeholderTextColor={COLORS.textDim}
                  style={styles.input}
                  multiline
                  maxLength={4000}
                  editable={!sending}
                  returnKeyType="send"
                  blurOnSubmit={false}
                  onSubmitEditing={() => void sendMessage()}
                  accessibilityLabel="Message Gemini"
                />
                <Pressable
                  onPress={() => void sendMessage()}
                  disabled={!input.trim() || sending}
                  style={({ pressed }) => [
                    styles.sendButton,
                    (!input.trim() || sending) && styles.sendDisabled,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Send message"
                >
                  <Ionicons name="arrow-up" size={20} color={COLORS.textPrimary} />
                </Pressable>
              </View>
              <Text style={styles.disclaimer}>
                AI can make mistakes. Verify important exam answers.
              </Text>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    pointerEvents: 'box-none',
  },
  safeArea: {
    flex: 1,
    pointerEvents: 'box-none',
  },
  dockArea: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    pointerEvents: 'box-none',
  },
  maximizedArea: {
    alignItems: 'stretch',
  },
  window: {
    overflow: 'hidden',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderActive,
    ...SHADOWS.card,
  },
  maximizedWindow: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
    borderWidth: 0,
  },
  topBar: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    backgroundColor: 'rgba(8, 12, 26, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderMuted,
  },
  heading: {
    flex: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  headerButton: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgCardElevated,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  aiBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  messages: {
    flex: 1,
  },
  messageContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  welcome: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  welcomeIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    marginBottom: SPACING.lg,
  },
  welcomeTitle: {
    color: COLORS.textPrimary,
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  welcomeText: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 480,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  suggestions: {
    width: '100%',
    maxWidth: 540,
    gap: SPACING.sm,
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  suggestionText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  assistantRow: {
    justifyContent: 'flex-start',
  },
  messageIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    marginBottom: 2,
  },
  bubble: {
    maxWidth: '84%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  userBubble: {
    backgroundColor: 'rgba(124, 58, 237, 0.32)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.38)',
    borderBottomRightRadius: RADIUS.sm,
  },
  assistantBubble: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    borderBottomLeftRadius: RADIUS.sm,
  },
  messageText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    lineHeight: 21,
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    minWidth: 130,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.incorrectBg,
    borderWidth: 1,
    borderColor: COLORS.incorrectBorder,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xs,
  },
  errorText: {
    flex: 1,
    color: COLORS.incorrectLight,
    fontSize: 12,
    lineHeight: 18,
  },
  composerArea: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderMuted,
    backgroundColor: 'rgba(8, 12, 26, 0.92)',
  },
  composer: {
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
    padding: SPACING.sm,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    borderRadius: RADIUS.xl,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    minHeight: 38,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 9,
    color: COLORS.textPrimary,
    fontSize: 14,
    lineHeight: 20,
    outlineStyle: 'none',
  } as object,
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.purple,
  },
  sendDisabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.75,
  },
  disclaimer: {
    color: COLORS.textDim,
    fontSize: 10,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});
