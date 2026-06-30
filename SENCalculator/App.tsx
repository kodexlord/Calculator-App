import React, { useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';

import { theme } from './src/theme';
import { Display } from './src/components/Display';
import { Keypad } from './src/components/Keypad';
import { InputModal } from './src/components/InputModal';
import { KeyInfo } from './src/keyLayouts';
import { evaluateExpression, livePreview } from './src/mathEngine';

export default function App() {
  // Load the selected Google Font: Outfit
  const [fontsLoaded] = useFonts({
    Outfit: Outfit_400Regular,
    OutfitSemiBold: Outfit_600SemiBold,
    OutfitBold: Outfit_700Bold,
  });

  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('0');
  const [isFinalResult, setIsFinalResult] = useState(true);
  const [isScientific, setIsScientific] = useState(false);
  const [modalType, setModalType] = useState<'nPr' | 'nCr' | 'STAT' | null>(null);

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </View>
    );
  }

  // Helper to delete last token (entire function/constant name if applicable)
  const deleteLastToken = (expr: string): string => {
    if (expr.length === 0) return '';
    const multiCharTokens = [
      'asin(', 'acos(', 'atan(', 'sinh(', 'cosh(', 'tanh(',
      'sin(', 'cos(', 'tan(', 'sqrt(', 'ln(', 'log(', 'pi'
    ];

    for (const token of multiCharTokens) {
      if (expr.endsWith(token)) {
        return expr.slice(0, -token.length);
      }
    }
    return expr.slice(0, -1);
  };

  const handleKeyPress = (key: KeyInfo) => {
    // If current state is Error, any key press recovers (clears and starts fresh, unless it's AC)
    const isError = result === 'Error';

    if (key.value === 'AC') {
      setExpression('');
      setResult('0');
      setIsFinalResult(true);
      return;
    }

    if (isError) {
      // Clear error and start fresh
      if (key.value === 'DEL') {
        setExpression('');
        setResult('0');
        setIsFinalResult(true);
        return;
      }
      setExpression(key.value);
      setResult(livePreview(key.value) || '0');
      setIsFinalResult(false);
      return;
    }

    if (key.value === 'DEL') {
      if (isFinalResult) {
        // If we just evaluated a result, DEL clears everything
        setExpression('');
        setResult('0');
        setIsFinalResult(true);
      } else {
        const nextExpr = deleteLastToken(expression);
        setExpression(nextExpr);
        setResult(livePreview(nextExpr) || '0');
      }
      return;
    }

    if (key.value === '=') {
      const finalRes = evaluateExpression(expression);
      setResult(finalRes);
      setIsFinalResult(true);
      return;
    }

    // Modal launchers
    if (key.type === 'modal') {
      setModalType(key.value as 'nPr' | 'nCr' | 'STAT');
      return;
    }

    // Handle operator vs value appending
    const isOperator = key.type === 'operator' || key.value === '^';
    
    if (isFinalResult) {
      if (isOperator) {
        // Continue from the previous result
        const base = result === 'Error' ? '' : result;
        const nextExpr = base + key.value;
        setExpression(nextExpr);
        setResult(livePreview(nextExpr) || base || '0');
        setIsFinalResult(false);
      } else {
        // Start fresh
        let nextExpr = key.value;
        if (key.type === 'function' && key.value !== 'x²' && key.value !== '!') {
          nextExpr = key.value + '(';
        } else if (key.value === 'x²') {
          nextExpr = '^2';
        }
        setExpression(nextExpr);
        setResult(livePreview(nextExpr) || '0');
        setIsFinalResult(false);
      }
    } else {
      // Append to active expression
      let appendVal = key.value;
      if (key.type === 'function' && key.value !== 'x²' && key.value !== '!') {
        appendVal = key.value + '(';
      } else if (key.value === 'x²') {
        appendVal = '^2';
      }

      const nextExpr = expression + appendVal;
      setExpression(nextExpr);
      setResult(livePreview(nextExpr) || result || '0');
    }
  };

  // Called when modal outputs a calculation
  const handleModalCalculate = (resultValue: string, expressionValue: string) => {
    setExpression(expressionValue);
    setResult(resultValue);
    setIsFinalResult(true);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" backgroundColor={theme.colors.background} />
        
        <View style={styles.container}>
          {/* Header Title */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>SEN Scientific Calculator</Text>
          </View>

          {/* Floating Card Display */}
          <Display
            expression={expression}
            result={result}
            isFinalResult={isFinalResult}
          />

          {/* Keypad */}
          <View style={styles.keypadWrapper}>
            <Keypad
              isScientific={isScientific}
              setIsScientific={setIsScientific}
              onKeyPress={handleKeyPress}
            />
          </View>
        </View>

        {/* Input Modal for nPr/nCr/STAT */}
        <InputModal
          visible={modalType !== null}
          type={modalType}
          onClose={() => setModalType(null)}
          onCalculate={handleModalCalculate}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 4,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'OutfitSemiBold',
    fontSize: 18,
    color: theme.colors.text,
    letterSpacing: 0.5,
  },
  keypadWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },
});
