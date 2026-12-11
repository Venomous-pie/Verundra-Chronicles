/**
 * 2.5D Top-Down Y-Sorting Helper.
 * Upright sprites use origin (0.5, 1.0) so their (x, y) sits at their ground contact point.
 * Objects lower on screen (higher Y) automatically render in front of objects higher on screen.
 */
export class DepthManager {
  static prepareUpright(gameObject, offsetY = 0) {
    if (gameObject.setOrigin) {
      gameObject.setOrigin(0.5, 1.0);
    }
    gameObject.depthOffsetY = offsetY;
    DepthManager.sort(gameObject);
    return gameObject;
  }

  static sort(gameObject) {
    const offset = gameObject.depthOffsetY || 0;
    gameObject.setDepth(Math.round(gameObject.y + offset));
  }

  static sortGroup(objects) {
    for (let i = 0; i < objects.length; i += 1) {
      if (objects[i] && objects[i].active !== false) {
        DepthManager.sort(objects[i]);
      }
    }
  }
}
