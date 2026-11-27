// Keyboard and mouse input, read once a frame. The turkey answers to the keys
// and to clicks alike: Space / Up / W jumps, Down / S slides, P pauses, Enter
// confirms, M mutes, and a click or tap jumps (or confirms on a menu screen).

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  let actions = 0;
  let jumpHeld = false;
  let slideHeld = false;
  let leftHeld = false;
  let rightHeld = false;

  function pressJump() {
    jumpHeld = true;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        pressJump();
        // Space also confirms: it starts the game from the title screen and
        // restarts it from an end screen, as the title screen promises.
        actions |= ACTION_CONFIRM;
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 'KeyS':
        slideHeld = true;
        event.preventDefault();
        break;
      case 'ArrowLeft':
      case 'KeyA':
        leftHeld = true;
        break;
      case 'ArrowRight':
      case 'KeyD':
        rightHeld = true;
        break;
      case 'Enter':
        actions |= ACTION_CONFIRM;
        break;
      case 'KeyP':
      case 'Escape':
        actions |= ACTION_PAUSE;
        break;
      case 'KeyM':
        actions |= ACTION_MUTE;
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        jumpHeld = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        slideHeld = false;
        break;
      case 'ArrowLeft':
      case 'KeyA':
        leftHeld = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        rightHeld = false;
        break;
      default:
        break;
    }
  }

  function onPointerDown(event) {
    event.preventDefault();
    pressJump();
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** Whether the jump key (or pointer) is held right now. */
    jumpHeld() {
      return jumpHeld;
    },
    /** Whether the slide key is held right now. */
    slideHeld() {
      return slideHeld;
    },
    /** -1, 0 or 1: the turkey can lean back or surge forward a little. */
    lean() {
      return (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);
    },
    /** One-shot actions since the last read; reading clears them. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
