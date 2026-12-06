import { Asset } from 'expo-asset';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

const questionPaper = Asset.fromModule(require('../assets/csirnet_chs_jun_2025.pdf'));

export function QuestionPaperDownload() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const downloadPaper = async () => {
    setBusy(true);
    setError('');
    try {
      await questionPaper.downloadAsync();
      const uri = questionPaper.localUri || questionPaper.uri;
      if (!uri) throw new Error('The question paper PDF could not be loaded.');

      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = uri;
        link.download = 'CSIR_NET_Chemical_Sciences_June_2025.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          dialogTitle: 'Save the CSIR NET question paper',
          mimeType: 'application/pdf',
          UTI: 'com.adobe.pdf',
        });
      } else {
        await Linking.openURL(uri);
      }
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : 'Unable to open or download the question paper.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => void downloadPaper()}
        disabled={busy}
        style={({ pressed }) => [styles.button, pressed && styles.pressed, busy && styles.busy]}
        accessibilityRole="button"
        accessibilityLabel="Download question paper PDF"
      >
        <View style={styles.icon}>
          <Ionicons name="document-text-outline" size={20} color={COLORS.cyanLight} />
        </View>
        <View style={styles.labelGroup}>
          <Text style={styles.title}>
            {busy ? 'Preparing PDF…' : 'Download question paper'}
          </Text>
          <Text style={styles.subtitle}>CSIR NET Chemical Sciences • PDF</Text>
        </View>
        <Ionicons
          name={Platform.OS === 'web' ? 'download-outline' : 'share-outline'}
          size={18}
          color={COLORS.cyanLight}
        />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xl,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderActive,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
  },
  labelGroup: {
    flex: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.75,
  },
  busy: {
    opacity: 0.65,
  },
  error: {
    color: COLORS.incorrectLight,
    fontSize: 12,
    marginTop: SPACING.xs,
  },
});
