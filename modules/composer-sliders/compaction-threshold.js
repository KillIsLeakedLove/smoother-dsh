// One owner for compaction threshold arithmetic shared by host and client.
export const isRatio = value => Number.isFinite(value) && value > 0 && value <= 1
export const isTokens = value => Number.isInteger(value) && value >= 0

export function pressureThreshold(window, output, policy) {
  if (!isTokens(window) || !isTokens(output) || policy?.auto !== true || !isRatio(policy.ratio)
    || !isTokens(policy.headroom) || (policy.retainRatio === undefined) === (policy.retainTokens === undefined)) return null
  const budget = window - output
  const threshold = Math.floor(Math.min(window * policy.ratio, budget - policy.headroom))
  if (policy.retainTail === false) return threshold > 0 ? threshold : null
  const retained = policy.retainRatio === undefined
    ? policy.retainTokens
    : isRatio(policy.retainRatio) && policy.retainRatio < policy.ratio
      ? Math.floor(budget * policy.retainRatio) : null
  return isTokens(retained) && retained < threshold ? threshold : null
}

export const fitsBudget = (window, output, policy) => window > output
  && (!policy?.auto || pressureThreshold(window, output, policy) !== null)
