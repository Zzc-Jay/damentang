// Keep the original key and fields for returning players.
class SaveManager {
  static KEY = 'damentang_save';
  static save(state) {
    const data = {
      scene: state.currentSceneId, inventory: state.inventory,
      collected: state.collectedElements, flags: state.flags,
      openingDone: true, endingSeen: state.endingSeen || null,
      inventoryPage: state.inventoryPage, time: Date.now()
    };
    try {
      localStorage.setItem(this.KEY, JSON.stringify(data));
      return true;
    } catch { return false; }
  }

  static load() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEY));
      if (!saved || typeof saved !== 'object' || !Array.isArray(saved.inventory)) return null;
      if (['kitchen','maple_tree'].includes(saved.scene)) saved.scene = 'study';
      if (!Object.hasOwn(SCENES,saved.scene)) return null;
      const inventory = saved.inventory.map(id => id === 'kitchen_talisman' ? 'ancestral_ward' : id);
      saved.inventory = [...new Set(inventory.filter(id => typeof id === 'string' && Object.hasOwn(ITEMS, id)))];
      for (const key of ['collected','flags']) {
        if (!saved[key] || typeof saved[key] !== 'object' || Array.isArray(saved[key])) saved[key] = {};
      }
      if (!Number.isInteger(saved.inventoryPage) || saved.inventoryPage < 0) saved.inventoryPage = 0;
      return saved;
    } catch { return null; }
  }

  static delete() {
    try { localStorage.removeItem(this.KEY); } catch {}
  }
}
