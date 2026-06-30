import React from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { theme } from '../theme';
import { basicLayout, scientificLayout, KeyInfo } from '../keyLayouts';
import { CalcButton } from './CalcButton';

interface KeypadProps {
  isScientific: boolean;
  setIsScientific: (val: boolean) => void;
  onKeyPress: (key: KeyInfo) => void;
}

export const Keypad: React.FC<KeypadProps> = ({ isScientific, setIsScientific, onKeyPress }) => {
  // Combine columns to render row by row based on layout rules
  const renderRows = () => {
    if (!isScientific) {
      // Basic Layout: 5 rows, each row has 1 left, 3 center, 1 right key = 5 columns
      return Array.from({ length: 5 }).map((_, rowIndex) => {
        const leftKey = basicLayout.left[rowIndex];
        const centerRow = basicLayout.center[rowIndex];
        const rightKey = basicLayout.right[rowIndex];

        const rowKeys = [leftKey, ...centerRow, rightKey];

        return (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {rowKeys.map((key, keyIndex) => (
              <CalcButton
                key={`btn-${rowIndex}-${keyIndex}`}
                item={key}
                onPress={() => onKeyPress(key)}
              />
            ))}
          </View>
        );
      });
    } else {
      // Scientific Layout: 7 rows, each row has 2 left, 3 center, 1 right key = 6 columns
      return Array.from({ length: 7 }).map((_, rowIndex) => {
        const leftRow = scientificLayout.left[rowIndex];
        const centerRow = scientificLayout.center[rowIndex];
        const rightKey = scientificLayout.right[rowIndex];

        const rowKeys = [...leftRow, ...centerRow, rightKey];

        return (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {rowKeys.map((key, keyIndex) => (
              <CalcButton
                key={`btn-${rowIndex}-${keyIndex}`}
                item={key}
                onPress={() => onKeyPress(key)}
              />
            ))}
          </View>
        );
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Mode Toggle Selector */}
      <View style={styles.toggleContainer}>
        <Pressable
          onPress={() => setIsScientific(false)}
          style={[
            styles.toggleButton,
            !isScientific && styles.toggleButtonActive,
          ]}
        >
          <Text
            style={[
              styles.toggleText,
              !isScientific && styles.toggleTextActive,
            ]}
          >
            Basic
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setIsScientific(true)}
          style={[
            styles.toggleButton,
            isScientific && styles.toggleButtonActive,
          ]}
        >
          <Text
            style={[
              styles.toggleText,
              isScientific && styles.toggleTextActive,
            ]}
          >
            Scientific
          </Text>
        </Pressable>
      </View>

      {/* Grid of keys */}
      <View style={styles.grid}>{renderRows()}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#EFE5D8',
    borderRadius: 24,
    padding: 4,
    marginBottom: 16,
    marginHorizontal: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: theme.colors.accent,
  },
  toggleText: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  grid: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
});
