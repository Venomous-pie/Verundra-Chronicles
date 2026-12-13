/**
 * 2.5D Top-Down Y-Sorting Helper & Occlusion Fader.
 * Upright sprites use origin (0.5, 1.0) so their (x, y) sits at their ground contact point.
 * Objects with footprints can specify `sortOffset` or an explicit `sortY`.
 */
export class DepthManager {
  static prepareUpright(gameObject, offsetOrOpts = 0) {
    if (gameObject.setOrigin) {
      gameObject.setOrigin(0.5, 1.0);
    }
    if (typeof offsetOrOpts === 'object' && offsetOrOpts !== null) {
      gameObject.depthOffsetY = offsetOrOpts.sortOffset ?? 0;
      if (typeof offsetOrOpts.sortY === 'number') {
        gameObject.sortYOverride = offsetOrOpts.sortY;
      }
    } else {
      gameObject.depthOffsetY = offsetOrOpts;
    }
    DepthManager.sort(gameObject);
    return gameObject;
  }

  static setSortY(gameObject, y) {
    gameObject.sortYOverride = y;
    DepthManager.sort(gameObject);
    return gameObject;
  }

  static getSortY(gameObject) {
    if (typeof gameObject.sortYOverride === 'number') {
      return gameObject.sortYOverride;
    }
    return gameObject.y + (gameObject.depthOffsetY || 0);
  }

  static sort(gameObject) {
    gameObject.setDepth(Math.round(DepthManager.getSortY(gameObject)));
  }

  static sortGroup(objects) {
    for (let i = 0; i < objects.length; i += 1) {
      if (objects[i] && objects[i].active !== false) {
        DepthManager.sort(objects[i]);
      }
    }
  }
}

/**
 * Fades overhead occluders (ceiling beams, tree canopies) to ~0.45 alpha
 * whenever a tracked actor walks behind them (actor.sortY < occluder.sortY and bounds overlap).
 */
export class OcclusionFader {
  constructor(occludedAlpha = 0.45) {
    this.occludedAlpha = occludedAlpha;
    this.occluders = [];
    this.actors = [];
  }

  addOccluder(obj, sortY = null, baseAlpha = 1) {
    obj.baseOcclusionAlpha = baseAlpha;
    obj.occlusionSortY = sortY ?? DepthManager.getSortY(obj);
    this.occluders.push(obj);
    return obj;
  }

  addActor(actorOrSprite) {
    this.actors.push(actorOrSprite);
  }

  update(delta = 16) {
    const t = Math.min(1, delta / 120);
    for (let i = 0; i < this.occluders.length; i += 1) {
      const occ = this.occluders[i];
      if (!occ || !occ.active) continue;
      const occBounds = occ.getBounds();
      let occluded = false;

      for (let j = 0; j < this.actors.length; j += 1) {
        const entry = this.actors[j];
        const sprite = entry?.sprite ?? entry;
        if (!sprite || !sprite.active) continue;
        const actorSortY = DepthManager.getSortY(sprite);
        if (actorSortY < occ.occlusionSortY) {
          const actorBounds = sprite.getBounds();
          if (Phaser.Geom.Intersects.RectangleToRectangle(occBounds, actorBounds)) {
            occluded = true;
            break;
          }
        }
      }

      const targetAlpha = occluded ? this.occludedAlpha : (occ.baseOcclusionAlpha ?? 1);
      occ.alpha += (targetAlpha - occ.alpha) * t;
    }
  }
}
