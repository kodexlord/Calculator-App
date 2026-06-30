export interface KeyInfo {
  value: string;
  label: string;
  type: 'number' | 'operator' | 'function' | 'modal' | 'control' | 'bracket';
}

export const basicLayout = {
  // Columns: Left (1), Center (3), Right (1)
  left: [
    { value: '(', label: '(', type: 'bracket' },
    { value: ')', label: ')', type: 'bracket' },
    { value: '', label: '', type: 'control' }, // placeholder/empty
    { value: '', label: '', type: 'control' },
    { value: '', label: '', type: 'control' },
  ] as KeyInfo[],
  center: [
    [
      { value: 'AC', label: 'AC', type: 'control' },
      { value: 'DEL', label: 'DEL', type: 'control' },
      { value: 'e', label: 'e', type: 'function' }, // constant e is fine in basic
    ],
    [
      { value: '7', label: '7', type: 'number' },
      { value: '8', label: '8', type: 'number' },
      { value: '9', label: '9', type: 'number' },
    ],
    [
      { value: '4', label: '4', type: 'number' },
      { value: '5', label: '5', type: 'number' },
      { value: '6', label: '6', type: 'number' },
    ],
    [
      { value: '1', label: '1', type: 'number' },
      { value: '2', label: '2', type: 'number' },
      { value: '3', label: '3', type: 'number' },
    ],
    [
      { value: '0', label: '0', type: 'number' },
      { value: '.', label: '.', type: 'number' },
      { value: 'π', label: 'π', type: 'number' }, // constant pi
    ],
  ] as KeyInfo[][],
  right: [
    { value: '÷', label: '÷', type: 'operator' },
    { value: '×', label: '×', type: 'operator' },
    { value: '-', label: '-', type: 'operator' },
    { value: '+', label: '+', type: 'operator' },
    { value: '=', label: '=', type: 'operator' },
  ] as KeyInfo[],
};

export const scientificLayout = {
  // Columns: Left (2 columns), Center (3 columns), Right (1 column)
  // We have 7 rows to comfortably fit all 39 keys
  left: [
    [
      { value: '(', label: '(', type: 'bracket' },
      { value: ')', label: ')', type: 'bracket' },
    ],
    [
      { value: 'sin', label: 'sin', type: 'function' },
      { value: 'asin', label: 'sin⁻¹', type: 'function' },
    ],
    [
      { value: 'cos', label: 'cos', type: 'function' },
      { value: 'acos', label: 'cos⁻¹', type: 'function' },
    ],
    [
      { value: 'tan', label: 'tan', type: 'function' },
      { value: 'atan', label: 'tan⁻¹', type: 'function' },
    ],
    [
      { value: 'sinh', label: 'sinh', type: 'function' },
      { value: 'cosh', label: 'cosh', type: 'function' },
    ],
    [
      { value: 'tanh', label: 'tanh', type: 'function' },
      { value: 'nPr', label: 'nPr', type: 'modal' },
    ],
    [
      { value: 'nCr', label: 'nCr', type: 'modal' },
      { value: 'STAT', label: 'STAT', type: 'modal' },
    ],
  ] as KeyInfo[][],
  center: [
    [
      { value: 'AC', label: 'AC', type: 'control' },
      { value: 'DEL', label: 'DEL', type: 'control' },
      { value: 'e', label: 'e', type: 'number' },
    ],
    [
      { value: '7', label: '7', type: 'number' },
      { value: '8', label: '8', type: 'number' },
      { value: '9', label: '9', type: 'number' },
    ],
    [
      { value: '4', label: '4', type: 'number' },
      { value: '5', label: '5', type: 'number' },
      { value: '6', label: '6', type: 'number' },
    ],
    [
      { value: '1', label: '1', type: 'number' },
      { value: '2', label: '2', type: 'number' },
      { value: '3', label: '3', type: 'number' },
    ],
    [
      { value: '0', label: '0', type: 'number' },
      { value: '.', label: '.', type: 'number' },
      { value: 'π', label: 'π', type: 'number' },
    ],
    [
      { value: '^', label: 'xʸ', type: 'function' },
      { value: 'x²', label: 'x²', type: 'function' },
      { value: 'sqrt', label: '√', type: 'function' },
    ],
    [
      { value: 'ln', label: 'ln', type: 'function' },
      { value: 'log', label: 'log', type: 'function' },
      { value: '!', label: 'x!', type: 'function' },
    ],
  ] as KeyInfo[][],
  right: [
    { value: '÷', label: '÷', type: 'operator' },
    { value: '×', label: '×', type: 'operator' },
    { value: '-', label: '-', type: 'operator' },
    { value: '+', label: '+', type: 'operator' },
    { value: '=', label: '=', type: 'operator' },
    { value: '', label: '', type: 'control' }, // placeholders for rows 6 & 7
    { value: '', label: '', type: 'control' },
  ] as KeyInfo[],
};
