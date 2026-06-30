import React, { useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { theme } from '../theme';

interface DisplayProps {
  expression: string;
  result: string;
  isFinalResult: boolean;
}

export const prettifyExpression = (expr: string): string => {
  return expr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/asin/g, 'sin⁻¹')
    .replace(/acos/g, 'cos⁻¹')
    .replace(/atan/g, 'tan⁻¹')
    .replace(/sqrt/g, '√')
    .replace(/pi/g, 'π');
};

export const Display: React.FC<DisplayProps> = ({ expression, result, isFinalResult }) => {
  const exprScrollViewRef = useRef<ScrollView>(null);
  const resultScrollViewRef = useRef<ScrollView>(null);

  const displayExpr = prettifyExpression(expression);

  return (
    <View style={styles.card}>
      {/* Expression Area (Top Line) */}
      <View style={styles.exprContainer}>
        <ScrollView
          ref={exprScrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={() => exprScrollViewRef.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.expressionText}>
            {displayExpr || '0'}
          </Text>
        </ScrollView>
      </View>

      {/* Result Area (Bottom Line) */}
      <View style={styles.resultContainer}>
        <ScrollView
          ref={resultScrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={() => resultScrollViewRef.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={styles.scrollContent}
        >
          <Text
            style={[
              styles.resultText,
              {
                color: isFinalResult ? theme.colors.text : theme.colors.textMuted,
                fontSize: isFinalResult ? 42 : 36,
                fontWeight: isFinalResult ? '700' : '500',
              },
            ]}
          >
            {result || (isFinalResult ? '0' : '')}
          </Text>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.displayStyle.borderRadius,
    backgroundColor: theme.displayStyle.backgroundColor,
    shadowColor: theme.displayStyle.shadowColor,
    shadowOffset: theme.displayStyle.shadowOffset,
    shadowOpacity: theme.displayStyle.shadowOpacity,
    shadowRadius: theme.displayStyle.shadowRadius,
    elevation: theme.displayStyle.elevation,
    marginHorizontal: theme.displayStyle.margin,
    marginTop: theme.displayStyle.margin,
    marginBottom: 8,
    padding: theme.displayStyle.padding,
    borderWidth: theme.displayStyle.borderWidth,
    borderColor: theme.displayStyle.borderColor,
    justifyContent: 'space-between',
    minHeight: 150,
  },
  exprContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    marginBottom: 8,
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  scrollContent: {
    alignItems: 'center',
  },
  expressionText: {
    fontFamily: theme.fonts.regular,
    fontSize: 22,
    color: theme.colors.textMuted,
  },
  resultText: {
    fontFamily: theme.fonts.regular,
  },
});
