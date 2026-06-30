import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from 'react-native';
import { theme } from '../theme';
import { computeNPr, computeNCr, computeStats, parseStatInput, cleanFloat } from '../mathEngine';

interface InputModalProps {
  visible: boolean;
  type: 'nPr' | 'nCr' | 'STAT' | null;
  onClose: () => void;
  onCalculate: (resultValue: string, expressionValue: string) => void;
}

export const InputModal: React.FC<InputModalProps> = ({ visible, type, onClose, onCalculate }) => {
  const [valN, setValN] = useState('');
  const [valR, setValR] = useState('');
  const [valStat, setValStat] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [statResult, setStatResult] = useState<{ mean: number; variance: number; stdDev: number } | null>(null);

  // Reset inputs when modal type changes or modal is closed
  useEffect(() => {
    setValN('');
    setValR('');
    setValStat('');
    setErrorMsg('');
    setStatResult(null);
  }, [type, visible]);

  if (!type) return null;

  const handleSubmit = () => {
    setErrorMsg('');
    try {
      if (type === 'nPr' || type === 'nCr') {
        const n = Number(valN);
        const r = Number(valR);

        if (valN.trim() === '' || valR.trim() === '') {
          setErrorMsg('Both fields are required');
          return;
        }
        if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) {
          setErrorMsg('Inputs must be non-negative integers');
          return;
        }
        if (n < r) {
          setErrorMsg('n must be greater than or equal to r');
          return;
        }

        const result = type === 'nPr' ? computeNPr(n, r) : computeNCr(n, r);
        const cleanedResult = cleanFloat(result);

        const opSymbol = type === 'nPr' ? 'P' : 'C';
        onCalculate(String(cleanedResult), `${n} ${opSymbol} ${r}`);
        onClose();
      } else if (type === 'STAT') {
        if (valStat.trim() === '') {
          setErrorMsg('Please enter comma-separated numbers');
          return;
        }
        const numbers = parseStatInput(valStat);
        const res = computeStats(numbers);
        setStatResult({
          mean: cleanFloat(res.mean),
          variance: cleanFloat(res.variance),
          stdDev: cleanFloat(res.stdDev),
        });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid input or calculation error');
    }
  };

  const handleApplyStatsToMain = () => {
    if (statResult) {
      // Set the mean as the main calculator result, with a summary expression
      onCalculate(String(statResult.mean), `mean(${valStat})`);
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardContainer}
          >
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {type === 'nPr' && 'nPr Permutations'}
                {type === 'nCr' && 'nCr Combinations'}
                {type === 'STAT' && 'STAT Statistics Summary'}
              </Text>

              {errorMsg !== '' && <Text style={styles.errorText}>{errorMsg}</Text>}

              <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Permutation / Combination Inputs */}
                {(type === 'nPr' || type === 'nCr') && (
                  <View style={styles.inputContainer}>
                    <View style={styles.row}>
                      <Text style={styles.inputLabel}>Enter n:</Text>
                      <TextInput
                        style={styles.input}
                        keyboardType="number-pad"
                        value={valN}
                        onChangeText={setValN}
                        placeholder="e.g. 5"
                        placeholderTextColor="#A09080"
                      />
                    </View>
                    <View style={styles.row}>
                      <Text style={styles.inputLabel}>Enter r:</Text>
                      <TextInput
                        style={styles.input}
                        keyboardType="number-pad"
                        value={valR}
                        onChangeText={setValR}
                        placeholder="e.g. 3"
                        placeholderTextColor="#A09080"
                      />
                    </View>
                  </View>
                )}

                {/* Statistics Input */}
                {type === 'STAT' && (
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Enter numbers (comma-separated):</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      keyboardType="numeric"
                      multiline
                      numberOfLines={3}
                      value={valStat}
                      onChangeText={(text) => {
                        setValStat(text);
                        setStatResult(null); // clear old stats result on typing
                      }}
                      placeholder="e.g. 10, 20.5, 30, 45"
                      placeholderTextColor="#A09080"
                    />

                    {statResult && (
                      <View style={styles.statResultCard}>
                        <Text style={styles.statResultTitle}>Results Summary</Text>
                        <View style={styles.statRow}>
                          <Text style={styles.statLabel}>Mean:</Text>
                          <Text style={styles.statValue}>{statResult.mean}</Text>
                        </View>
                        <View style={styles.statRow}>
                          <Text style={styles.statLabel}>Variance (σ²):</Text>
                          <Text style={styles.statValue}>{statResult.variance}</Text>
                        </View>
                        <View style={styles.statRow}>
                          <Text style={styles.statLabel}>Std Dev (σ):</Text>
                          <Text style={styles.statValue}>{statResult.stdDev}</Text>
                        </View>
                      </View>
                    )}
                  </View>
                )}
              </ScrollView>

              {/* Action Buttons */}
              <View style={styles.buttonRow}>
                <Pressable style={[styles.btn, styles.btnCancel]} onPress={onClose}>
                  <Text style={[styles.btnText, styles.cancelText]}>Cancel</Text>
                </Pressable>

                {statResult && type === 'STAT' ? (
                  <Pressable style={[styles.btn, styles.btnConfirm]} onPress={handleApplyStatsToMain}>
                    <Text style={styles.btnText}>Use Mean</Text>
                  </Pressable>
                ) : (
                  <Pressable style={[styles.btn, styles.btnConfirm]} onPress={handleSubmit}>
                    <Text style={styles.btnText}>Calculate</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  keyboardContainer: {
    width: '100%',
    maxWidth: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '100%',
    backgroundColor: theme.colors.background,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  modalTitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  scrollContent: {
    paddingVertical: 8,
  },
  inputContainer: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputLabel: {
    fontFamily: theme.fonts.regular,
    fontSize: 15,
    color: theme.colors.text,
    width: 70,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: '#FFFFFF',
    fontFamily: theme.fonts.regular,
  },
  textArea: {
    height: 80,
    width: '100%',
    textAlignVertical: 'top',
    paddingVertical: 10,
    marginTop: 8,
  },
  errorText: {
    fontFamily: theme.fonts.regular,
    color: '#C0392B',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  btnCancel: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: '#FFFFFF',
  },
  btnConfirm: {
    backgroundColor: theme.colors.accent,
  },
  btnText: {
    fontFamily: theme.fonts.regular,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cancelText: {
    color: theme.colors.textMuted,
  },
  statResultCard: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statResultTitle: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  statLabel: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    color: theme.colors.textMuted,
  },
  statValue: {
    fontFamily: theme.fonts.regular,
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
