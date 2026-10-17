// Haptic feedback disabled globally per user request.
// All methods are no-ops. Call sites remain unchanged.
const noop = () => {};

export const haptic = {
  light: noop,
  medium: noop,
  heavy: noop,
  success: noop,
  error: noop,
  notification: noop,
};
