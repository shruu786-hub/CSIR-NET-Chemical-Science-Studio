import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

type CalculatorModalProps = {
  visible: boolean;
  onClose: () => void;
};

const normalizeExpression = (expression: string) =>
  expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt');

const factorial = (value: number) => {
  if (!Number.isInteger(value) || value < 0 || value > 170) {
    throw new Error('Invalid factorial');
  }
  let result = 1;
  for (let index = 2; index <= value; index += 1) result *= index;
  return result;
};

const evaluateExpression = (rawExpression: string) => {
  const expression = normalizeExpression(rawExpression).replace(/\s/g, '');
  if (!expression) throw new Error('Enter a calculation');

  let position = 0;
  const peek = () => expression[position];

  const parseExpression = (): number => {
    let value = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const operator = peek();
      position += 1;
      const right = parseTerm();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  };

  const parseTerm = (): number => {
    let value = parsePower();
    while (peek() === '*' || peek() === '/') {
      const operator = peek();
      position += 1;
      const right = parsePower();
      if (operator === '/' && right === 0) throw new Error('Cannot divide by zero');
      value = operator === '*' ? value * right : value / right;
    }
    return value;
  };

  const parsePower = (): number => {
    let value = parseUnary();
    if (peek() === '^') {
      position += 1;
      value = value ** parsePower();
    }
    return value;
  };

  const parseUnary = (): number => {
    if (peek() === '+') {
      position += 1;
      return parseUnary();
    }
    if (peek() === '-') {
      position += 1;
      return -parseUnary();
    }
    return parsePostfix();
  };

  const parsePostfix = (): number => {
    let value = parseFactor();
    while (peek() === '%' || peek() === '!') {
      const operator = peek();
      position += 1;
      value = operator === '%' ? value / 100 : factorial(value);
    }
    return value;
  };

  const parseFactor = (): number => {
    if (peek() === '(') {
      position += 1;
      const value = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      position += 1;
      return value;
    }

    if (/[0-9.]/.test(peek() || '')) {
      const start = position;
      while (/[0-9.]/.test(peek() || '')) position += 1;
      const number = Number(expression.slice(start, position));
      if (!Number.isFinite(number)) throw new Error('Invalid number');
      return number;
    }

    const identifierStart = position;
    while (/[a-z]/i.test(peek() || '')) position += 1;
    const identifier = expression.slice(identifierStart, position);

    if (identifier === 'pi') return Math.PI;
    if (identifier === 'e') return Math.E;
    if (!identifier) throw new Error('Invalid expression');

    if (peek() === '(') {
      position += 1;
      const argument = parseExpression();
      if (peek() !== ')') throw new Error('Missing closing parenthesis');
      position += 1;

      const functions: Record<string, (value: number) => number> = {
        sin: (value) => Math.sin((value * Math.PI) / 180),
        cos: (value) => Math.cos((value * Math.PI) / 180),
        tan: (value) => Math.tan((value * Math.PI) / 180),
        asin: (value) => (Math.asin(value) * 180) / Math.PI,
        acos: (value) => (Math.acos(value) * 180) / Math.PI,
        atan: (value) => (Math.atan(value) * 180) / Math.PI,
        sqrt: Math.sqrt,
        log: Math.log10,
        ln: Math.log,
        abs: Math.abs,
        exp: Math.exp,
      };

      const fn = functions[identifier];
      if (!fn) throw new Error(`Unknown function: ${identifier}`);
      const result = fn(argument);
      if (!Number.isFinite(result)) throw new Error('Undefined result');
      return result;
    }

    throw new Error(`Unknown value: ${identifier}`);
  };

  const result = parseExpression();
  if (position !== expression.length) throw new Error('Invalid expression');
  if (!Number.isFinite(result)) throw new Error('Undefined result');
  return result;
};

export function CalculatorModal({ visible, onClose }: CalculatorModalProps) {
  const { width } = useWindowDimensions();
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [lastAnswer, setLastAnswer] = useState('');

  const append = (value: string) => {
    setExpression((current) => `${current}${value}`);
    setResult('');
  };

  const backspace = () => {
    setExpression((current) => current.slice(0, -1));
    setResult('');
  };

  const clear = () => {
    setExpression('');
    setResult('');
  };

  const calculate = () => {
    try {
      const value = evaluateExpression(expression);
      const formatted =
        Math.abs(value) >= 1e12 || (Math.abs(value) > 0 && Math.abs(value) < 1e-9)
          ? value.toExponential(8).replace(/\.?0+e/, 'e')
          : Number(value.toPrecision(12)).toString();
      setResult(formatted);
      setLastAnswer(formatted);
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Error');
    }
  };

  const keys = [
    ['AC', '(', ')', 'DEL', '÷'],
    ['sin(', 'cos(', 'tan(', 'log(', 'ln('],
    ['√(', 'x²', '1/', 'π', '×'],
    ['7', '8', '9', '-', '%'],
    ['4', '5', '6', '+', '!'],
    ['1', '2', '3', '^', 'Ans'],
    ['0', '.', 'e', '=', ''],
  ];

  const handleKey = (key: string) => {
    if (!key) return;
    if (key === 'AC') clear();
    else if (key === 'DEL') backspace();
    else if (key === '=') calculate();
    else if (key === 'x²') append('^2');
    else if (key === '1/') append('1/');
    else if (key === 'Ans') append(lastAnswer);
    else append(key);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            width >= 980 ? styles.sheetDesktop : undefined,
          ]}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Exam Calculator</Text>
              <Text style={styles.subtitle}>Angles are in degrees</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close calculator"
            >
              <Ionicons name="close" size={20} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.display}>
            <TextInput
              value={expression}
              onChangeText={(text) => {
                setExpression(text);
                setResult('');
              }}
              placeholder="0"
              placeholderTextColor={COLORS.textDim}
              style={styles.expressionInput}
              selectionColor={COLORS.cyanLight}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text
              style={[
                styles.result,
                result && result.includes(' ') ? styles.errorResult : undefined,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {result ? `= ${result}` : ' '}
            </Text>
          </View>

          <View style={styles.keypad}>
            {keys.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.keyRow}>
                {row.map((key) => {
                  if (!key) return <View key={`${rowIndex}-empty`} style={styles.emptyKey} />;
                  const accent =
                    key === '='
                      ? styles.equalKey
                      : ['AC', 'DEL'].includes(key)
                        ? styles.clearKey
                        : ['+', '-', '×', '÷', '^', '%'].includes(key)
                          ? styles.operatorKey
                          : undefined;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => handleKey(key)}
                      style={({ pressed }) => [
                        styles.key,
                        accent,
                        pressed && styles.keyPressed,
                        Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={key === 'DEL' ? 'Delete' : key}
                    >
                      <Text
                        style={[
                          styles.keyText,
                          (key === '=' || key === 'AC') && styles.accentKeyText,
                        ]}
                      >
                        {key}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 430,
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: COLORS.borderActive,
    padding: SPACING.lg,
  },
  sheetDesktop: {
    maxWidth: 500,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgCardElevated,
  },
  display: {
    minHeight: 96,
    backgroundColor: COLORS.bgInput,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    justifyContent: 'center',
  },
  expressionInput: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    height: 38,
  },
  result: {
    color: COLORS.cyanLight,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'right',
  },
  errorResult: {
    color: COLORS.incorrectLight,
  },
  keypad: {
    marginTop: SPACING.md,
    gap: 7,
  },
  keyRow: {
    flexDirection: 'row',
    gap: 7,
  },
  key: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgCardElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
  },
  emptyKey: {
    flex: 1,
  },
  keyPressed: {
    opacity: 0.72,
  },
  operatorKey: {
    backgroundColor: 'rgba(124, 58, 237, 0.24)',
    borderColor: 'rgba(167, 139, 250, 0.45)',
  },
  clearKey: {
    backgroundColor: COLORS.incorrectBg,
    borderColor: COLORS.incorrectBorder,
  },
  equalKey: {
    backgroundColor: COLORS.cyan,
    borderColor: COLORS.cyanLight,
  },
  keyText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  accentKeyText: {
    color: '#FFFFFF',
  },
});
