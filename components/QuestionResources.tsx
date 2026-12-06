import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { QuestionImage, QuestionReference } from '@/types/question';
import { QUESTION_SVG_ASSETS } from '@/utils/questionSvgAssets';

function sanitizeSvgMarkup(markup: string): string {
  return markup.replace(/\s+aria-label=(?:"[^"]*"|'[^']*')/gi, '');
}

function QuestionFigure({
  image,
  title = 'Question figure',
}: {
  image: QuestionImage;
  title?: string;
}) {
  const [svg, setSvg] = useState(
    image.inline_svg ? sanitizeSvgMarkup(image.inline_svg) : ''
  );
  const [error, setError] = useState('');
  const [zoomVisible, setZoomVisible] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [previewWidth, setPreviewWidth] = useState(0);
  const { width, height } = useWindowDimensions();
  const viewBox = svg.match(
    /viewBox=["']\s*([0-9.e+-]+)[ ,]+([0-9.e+-]+)[ ,]+([0-9.e+-]+)[ ,]+([0-9.e+-]+)/i
  );
  const ratio = viewBox ? Number(viewBox[3]) / Number(viewBox[4]) : 1;
  const aspectRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  const renderedWidth = previewWidth
    ? Math.min(previewWidth, 360 * aspectRatio)
    : undefined;
  const renderedHeight = renderedWidth ? renderedWidth / aspectRatio : 250;
  const viewerWidth = Math.max(1, Math.min(width - 32, (height - 180) * aspectRatio));
  const viewerHeight = viewerWidth / aspectRatio;
  const scaledWidth = viewerWidth * zoom;
  const scaledHeight = viewerHeight * zoom;

  useEffect(() => {
    let active = true;
    setError('');

    if (image.inline_svg) {
      setSvg(sanitizeSvgMarkup(image.inline_svg));
      return () => {
        active = false;
      };
    }

    const moduleId = QUESTION_SVG_ASSETS[image.file];
    if (!moduleId) {
      setError('This question figure is not available.');
      setSvg('');
      return () => {
        active = false;
      };
    }

    const asset = Asset.fromModule(moduleId);
    void (async () => {
      await asset.downloadAsync();
      const uri = Platform.OS === 'web' ? asset.uri : asset.localUri;
      if (!uri) throw new Error(`Could not load question figure: ${image.file}`);

      let markup: string;
      if (Platform.OS === 'web') {
        const response = await fetch(uri);
        if (!response.ok) throw new Error(`Could not load question figure: ${image.file}`);
        markup = await response.text();
      } else {
        markup = await FileSystem.readAsStringAsync(uri);
      }

      if (active) setSvg(sanitizeSvgMarkup(markup));
    })().catch((loadError: unknown) => {
      if (active) {
        setError(
          loadError instanceof Error ? loadError.message : 'Could not load this question figure.'
        );
      }
    });

    return () => {
      active = false;
    };
  }, [image.file, image.inline_svg]);

  return (
    <>
      <View style={styles.figureCard}>
        {svg ? (
          <Pressable
            onPress={() => {
              setZoom(1);
              setZoomVisible(true);
            }}
            style={styles.figurePressable}
            onLayout={(event) => setPreviewWidth(event.nativeEvent.layout.width)}
            accessibilityRole="button"
            accessibilityLabel={`Zoom in on ${title.toLowerCase()}${image.alt ? `: ${image.alt}` : ''}`}
            accessibilityHint="Opens an image viewer with zoom controls"
          >
            <SvgXml
              xml={svg}
              width={renderedWidth ?? '100%'}
              height={renderedHeight}
            />
            <View style={styles.zoomHint}>
              <Ionicons name="expand-outline" size={13} color={COLORS.cyanLight} />
              <Text style={styles.zoomHintText}>Tap to zoom</Text>
            </View>
          </Pressable>
        ) : (
          <Text style={styles.figureStatus}>{error || 'Loading figure…'}</Text>
        )}
        {image.alt ? <Text style={styles.figureCaption}>{image.alt}</Text> : null}
      </View>

      <Modal
        visible={zoomVisible}
        animationType="fade"
        onRequestClose={() => setZoomVisible(false)}
      >
        <View style={styles.viewer}>
          <View style={styles.viewerHeader}>
            <Text style={styles.viewerTitle} numberOfLines={1}>{title}</Text>
            <Pressable
              onPress={() => setZoomVisible(false)}
              style={styles.viewerIconButton}
              accessibilityRole="button"
              accessibilityLabel="Close image viewer"
            >
              <Ionicons name="close" size={22} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.zoomControls}>
            <Pressable
              onPress={() => setZoom((current) => Math.max(1, current - 0.5))}
              disabled={zoom <= 1}
              style={[styles.viewerIconButton, zoom <= 1 && styles.disabledControl]}
              accessibilityRole="button"
              accessibilityLabel="Zoom out"
            >
              <Ionicons name="remove" size={22} color={COLORS.textPrimary} />
            </Pressable>
            <Text style={styles.zoomLevel}>{Math.round(zoom * 100)}%</Text>
            <Pressable
              onPress={() => setZoom((current) => Math.min(4, current + 0.5))}
              disabled={zoom >= 4}
              style={[styles.viewerIconButton, zoom >= 4 && styles.disabledControl]}
              accessibilityRole="button"
              accessibilityLabel="Zoom in"
            >
              <Ionicons name="add" size={22} color={COLORS.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => setZoom(1)}
              style={styles.resetZoomButton}
              accessibilityRole="button"
              accessibilityLabel="Reset zoom"
            >
              <Text style={styles.resetZoomText}>Reset</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            style={styles.viewerImageArea}
            contentContainerStyle={[
              styles.viewerHorizontalContent,
              { width: Math.max(width, scaledWidth) },
            ]}
          >
            <ScrollView
              style={[
                styles.viewerVerticalScroll,
                {
                  width: Math.max(width, scaledWidth),
                  height: Math.max(1, height - 150),
                },
              ]}
              contentContainerStyle={[
                styles.viewerVerticalContent,
                { minHeight: Math.max(height - 150, scaledHeight) },
              ]}
              showsVerticalScrollIndicator
            >
              <View style={styles.zoomedFigure}>
                <SvgXml
                  xml={svg}
                  width={scaledWidth}
                  height={scaledHeight}
                />
              </View>
            </ScrollView>
          </ScrollView>
          {image.alt ? <Text style={styles.viewerCaption}>{image.alt}</Text> : null}
        </View>
      </Modal>
    </>
  );
}

export function QuestionResources({
  images = [],
  equationImages = [],
  references = [],
}: {
  images?: QuestionImage[];
  equationImages?: QuestionImage[];
  references?: QuestionReference[];
}) {
  const [linkError, setLinkError] = useState('');
  if (images.length === 0 && equationImages.length === 0 && references.length === 0) return null;

  const openReference = async (url: string) => {
    setLinkError('');
    try {
      await Linking.openURL(url);
    } catch (error) {
      setLinkError(
        error instanceof Error ? error.message : 'Unable to open this reference link.'
      );
    }
  };

  return (
    <View style={styles.resources}>
      {images.map((image) => (
        <QuestionFigure key={image.file} image={image} />
      ))}

      {equationImages.length > 0 ? (
        <View style={styles.equations}>
          <Text style={styles.heading}>Equations &amp; Working</Text>
          {equationImages.map((image) => (
            <QuestionFigure
              key={image.file}
              image={image}
              title="Equation and working"
            />
          ))}
        </View>
      ) : null}

      {references.length > 0 ? (
        <View style={styles.references}>
          <Text style={styles.heading}>References</Text>
          {references.map((reference) => (
            <Pressable
              key={reference.url}
              onPress={() => void openReference(reference.url)}
              style={({ pressed }) => [styles.reference, pressed && styles.pressed]}
              accessibilityRole="link"
              accessibilityLabel={`Open reference: ${reference.title}`}
            >
              <View style={styles.referenceText}>
                <Text style={styles.referenceTitle}>{reference.title}</Text>
                <Text style={styles.referenceMeta}>
                  {[reference.source, reference.license].filter(Boolean).join(' • ')}
                </Text>
              </View>
              <Ionicons name="open-outline" size={16} color={COLORS.cyanLight} />
            </Pressable>
          ))}
          {linkError ? <Text style={styles.error}>{linkError}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  resources: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  figureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    padding: SPACING.sm,
    alignItems: 'center',
    overflow: 'hidden',
  },
  figurePressable: {
    width: '100%',
    alignItems: 'center',
  },
  zoomHint: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(8, 12, 26, 0.82)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  zoomHintText: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: '700',
  },
  figureStatus: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
    padding: SPACING.xl,
  },
  figureCaption: {
    width: '100%',
    color: '#334155',
    fontSize: 11,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  viewer: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    paddingTop: Platform.OS === 'ios' ? 48 : SPACING.md,
    paddingBottom: SPACING.md,
  },
  viewerHeader: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
  },
  viewerTitle: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  viewerIconButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgCardElevated,
  },
  zoomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  zoomLevel: {
    width: 54,
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  disabledControl: {
    opacity: 0.4,
  },
  resetZoomButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgCardElevated,
  },
  resetZoomText: {
    color: COLORS.cyanLight,
    fontSize: 12,
    fontWeight: '700',
  },
  viewerImageArea: {
    flex: 1,
  },
  viewerHorizontalContent: {
    alignItems: 'center',
  },
  viewerVerticalScroll: {
    flexGrow: 0,
  },
  viewerVerticalContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomedFigure: {
    backgroundColor: '#FFFFFF',
  },
  viewerCaption: {
    color: COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
  },
  references: {
    gap: SPACING.xs,
  },
  equations: {
    gap: SPACING.xs,
  },
  heading: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  reference: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
  },
  referenceText: {
    flex: 1,
  },
  referenceTitle: {
    color: COLORS.cyanLight,
    fontSize: 13,
    fontWeight: '700',
  },
  referenceMeta: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  error: {
    color: COLORS.incorrectLight,
    fontSize: 11,
  },
});
