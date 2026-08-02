// Minimal utilities to compute next instalment for simple / compound interest.
// For demo only; production must handle edge cases and rounding.

function simpleInterestNextInstallment(principal, annualRatePercent, remainingMonths) {
  if (!annualRatePercent || remainingMonths <= 0) return principal / remainingMonths;
  const totalInterest = principal * (annualRatePercent / 100) * (remainingMonths / 12);
  const total = principal + totalInterest;
  return total / remainingMonths;
}

function compoundMonthlyInstallment(principal, annualRatePercent, remainingMonths) {
  if (!annualRatePercent || remainingMonths <= 0) return principal / remainingMonths;
  const r = (annualRatePercent / 100) / 12;
  const n = remainingMonths;
  const installment = (principal * r) / (1 - Math.pow(1 + r, -n));
  return installment;
}

module.exports = { simpleInterestNextInstallment, compoundMonthlyInstallment };