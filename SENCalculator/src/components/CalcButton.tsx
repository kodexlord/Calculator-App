import React from 'react';
import { Pressable, Text, StyleSheet, Platform } from 'react-native';
import { theme } from '../theme';
import { KeyInfo } from '../keyLayouts';

interface CalcButtonProps {
  item: KeyInfo;
  onPress: () => void;
}

export const CalcButton: React.FC<CalcButtonProps> = ({ item, onPress }) => {
  if (item.value === '') {
    return <Pressable style={[styles.button, styles.empty]} disabled={true} />;
  }

  const isEquals = item.value === '=';
  const isAC = item.value === 'AC' || item.value === 'DEL';

  const getNormalBgColor = () => {
    if (isEquals) return theme.colors.buttonEqualsBg;
    if (isAC) return '#FCDAD7'; // soft red-tint for AC/DEL
    switch (item.type) {
      case 'number':
        return theme.colors.buttonNumberBg;
      case 'operator':
        return theme.colors.buttonOperatorBg;
      case 'function':
      case 'bracket':
        return theme.colors.buttonFunctionBg;
      case 'modal':
        return '#E6DFD5'; // slightly different shade for modal launchers
      default:
        return theme.colors.buttonNumberBg;
    }
  };

  const getPressedBgColor = () => {
    if (isEquals) return theme.colors.accentLight;
    if (isAC) return '#F7B4AE';
    return '#E0D6C8'; // general pressed color
  };

  const getTextColor = () => {
    if (isEquals) return theme.colors.buttonEqualsText;
    if (isAC) return '#C0392B';
    if (item.type === 'operator') return theme.colors.accent; // accent for operator text
    return theme.colors.text;
  };

  const getFontSize = () => {
    if (item.label.length > 3) return 14;
    if (item.label.length === 3) return 16;
    return 20;
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed ? getPressedBgColor() : getNormalBgColor(),
          transform: [{ scale: pressed ? 0.95 : 1 }],
          // Elevation & Shadow for light theme keys
          shadowColor: theme.colors.keyShadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: pressed ? 0.02 : 1,
          shadowRadius: pressed ? 1 : 4,
          elevation: pressed ? 1 : 3,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: getTextColor(),
            fontSize: getFontSize(),
          },
        ]}
      >
        {item.label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: theme.keyShape.borderRadius,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...Platform.select({
      ios: {
        shadowColor: theme.colors.keyShadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  empty: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
  text: {
    fontFamily: theme.fonts.regular,
    fontWeight: '600',
  },
});
