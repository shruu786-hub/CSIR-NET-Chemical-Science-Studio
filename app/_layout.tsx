import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';
import { QuizProgressProvider } from '@/context/QuizProgressContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QuizProgressProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.bgPrimary },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="practice/[questionNumber]" />
          <Stack.Screen name="results" />
          <Stack.Screen
            name="chat"
            options={{
              presentation: 'transparentModal',
              animation: 'fade',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
        </Stack>
      </QuizProgressProvider>
    </SafeAreaProvider>
  );
}
