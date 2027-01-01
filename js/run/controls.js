const JUMP_KEYS = [' ', 'ArrowUp', 'w'];

const isJumpKey = event => JUMP_KEYS.includes(event.key) && !event.target.closest('button');

export const bindControls = ({ dialog, canvas, onPress, onRelease }) => {
  dialog.addEventListener('keydown', event => {
    if (!isJumpKey(event)) return;
    event.preventDefault();
    if (!event.repeat) onPress();
  });

  dialog.addEventListener('keyup', event => {
    if (isJumpKey(event)) onRelease();
  });

  canvas.addEventListener('pointerdown', event => {
    event.preventDefault();
    onPress();
  });

  addEventListener('pointerup', onRelease);
  addEventListener('pointercancel', onRelease);
};
