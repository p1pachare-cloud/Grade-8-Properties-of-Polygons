const ONES = [
  '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen'
];

const TENS = [
  '', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'
];

function numberToWords(num) {
  if (num === 0) return 'zero';
  if (num < 0) return 'negative ' + numberToWords(-num);

  let words = '';

  if (Math.floor(num / 1000) > 0) {
    words += numberToWords(Math.floor(num / 1000)) + ' thousand ';
    num %= 1000;
  }

  if (Math.floor(num / 100) > 0) {
    words += ONES[Math.floor(num / 100)] + ' hundred ';
    num %= 100;
  }

  if (num > 0) {
    if (num < 20) {
      words += ONES[num];
    } else {
      words += TENS[Math.floor(num / 10)];
      if (num % 10 > 0) {
        words += '-' + ONES[num % 10];
      }
    }
  }

  return words.trim();
}

export function speakify(text) {
  if (!text || typeof text !== 'string') return '';

  let res = text;

  // Degrees
  res = res.replace(/(\d+(?:\.\d+)?)°/g, (_, num) => {
    return `${speakifyNumber(num)} degrees`;
  });

  // Math operators
  res = res.replace(/−|–/g, ' minus ');
  res = res.replace(/\+/g, ' plus ');
  res = res.replace(/×|\*/g, ' times ');
  res = res.replace(/÷|\//g, ' divided by ');
  res = res.replace(/=/g, ' equals ');
  res = res.replace(/∠([A-Za-z]+)/g, (_, letters) => `angle ${letters.split('').join(' ')}`);

  // Formulas like (n - 2)
  res = res.replace(/\(n\s+minus\s+(\d+)\)/g, (_, d) => `n minus ${numberToWords(Number(d))}`);

  // Algebraic variables like 2x, 3x
  res = res.replace(/(\d+)x/g, (_, c) => `${numberToWords(Number(c))} x`);

  // Numbers remaining
  res = res.replace(/\b\d+(\.\d+)?\b/g, (match) => {
    return speakifyNumber(match);
  });

  // Clean up extra spaces
  return res.replace(/\s+/g, ' ').trim();
}

function speakifyNumber(numStr) {
  if (numStr.includes('.')) {
    const [intPart, decPart] = numStr.split('.');
    const intWords = numberToWords(Number(intPart));
    const decWords = decPart.split('').map(d => numberToWords(Number(d))).join(' ');
    return `${intWords} point ${decWords}`;
  }
  return numberToWords(Number(numStr));
}
