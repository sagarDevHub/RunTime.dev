// import { create } from 'zustand';
// import { Id } from '../../../../convex/_generated/dataModel';

// interface TabState {
//   openTabs: Id<'files'>[];
//   activeTabId: Id<'files'> | null;
//   previewTabId: Id<'files'> | null;
// }

// const defaultTabState: TabState = {
//   openTabs: [],
//   activeTabId: null,
//   previewTabId: null,
// };

// interface EditorStore {
//   tabs: Map<Id<'projects'>, TabState>;
//   getTabState: (projectId: Id<'projects'>) => TabState;
//   openFile: (projectId: Id<'projects'>, fileId: Id<'files'>, options: { pinned: boolean }) => void;
//   closeTab: (projectId: Id<'projects'>, fileId: Id<'files'>) => void;
//   closeAllTabs: (projectId: Id<'projects'>) => void;
//   setActiveTab: (projectId: Id<'projects'>, fileId: Id<'files'>) => void;
// }

// export const useEditorStore = create<EditorStore>()((set, get) => ({
//   tabs: new Map(),
//   getTabState: projectId => {
//     return get().tabs.get(projectId) ?? defaultTabState;
//   },
//   openFile: (projectId, fileId, { pinned }) => {
//     const tabs = new Map(get().tabs);
//     const state = tabs.get(projectId) ?? defaultTabState;
//     const { openTabs, previewTabId } = state;
//     const isOpen = openTabs.includes(fileId);

//     // Case 1: Opening as preview - replace existing preview or add new
//     if (!isOpen && !pinned) {
//       const newTabs = previewTabId
//         ? openTabs.map(id => (id === previewTabId ? fileId : id))
//         : [...openTabs, fileId];

//       tabs.set(projectId, {
//         openTabs: newTabs,
//         activeTabId: fileId,
//         previewTabId: fileId,
//       });

//       set({ tabs });
//       return;
//     }

//     // Case 2: Opening as pinned - add new tab
//     if (!isOpen && pinned) {
//       tabs.set(projectId, {
//         ...state,
//         openTabs: [...openTabs, fileId],
//         activeTabId: fileId,
//       });

//       set({ tabs });
//       return;
//     }

//     // Case 3: File already open - jsut activate (and pin if double-clicked)
//     const shouldPin = pinned && previewTabId === fileId;
//     tabs.set(projectId, {
//       ...state,
//       activeTabId: fileId,
//       previewTabId: shouldPin ? null : previewTabId,
//     });
//     set({ tabs });
//   },

//   closeTab: (projectId, fileId) => {
//     const tabs = new Map(get().tabs);
//     const state = tabs.get(projectId) ?? defaultTabState;
//     const { openTabs, activeTabId, previewTabId } = state;
//     const tabIndex = openTabs.indexOf(fileId);

//     if (tabIndex === -1) return;

//     const newTabs = openTabs.filter(id => id !== fileId);

//     let newActiveTabId = activeTabId;
//     if (activeTabId === fileId) {
//       if (newTabs.length === 0) {
//         newActiveTabId = null;
//       } else if (tabIndex >= newTabs.length) {
//         newActiveTabId = newTabs[newTabs.length - 1];
//       } else {
//         newActiveTabId = newTabs[tabIndex];
//       }
//     }

//     tabs.set(projectId, {
//       openTabs: newTabs,
//       activeTabId: newActiveTabId,
//       previewTabId: previewTabId === fileId ? null : previewTabId,
//     });
//     set({ tabs });
//   },

//   closeAllTabs: projectId => {
//     const tabs = new Map(get().tabs);
//     tabs.get(projectId, defaultTabState);
//     set({ tabs });
//   },

//   setActiveTab: (projectId, fileId) => {
//     const tabs = new Map(get().tabs);
//     const state = tabs.get(projectId) ?? defaultTabState;
//     tabs.set(projectId, { ...state, activeTabId: fileId });
//     set({ tabs });
//   },
// }));

import { create } from 'zustand';
import { Id } from '../../../../convex/_generated/dataModel';

interface TabState {
  openTabs: Id<'files'>[];
  activeTabId: Id<'files'> | null;
  previewTabId: Id<'files'> | null;
}

const defaultTabState: TabState = {
  openTabs: [],
  activeTabId: null,
  previewTabId: null,
};

interface EditorStore {
  // Use plain object mapping project IDs to TabState for reliable React reactivity
  tabs: Record<string, TabState>;
  getTabState: (projectId: Id<'projects'>) => TabState;
  openFile: (
    projectId: Id<'projects'>,
    fileId: Id<'files'>,
    options?: { pinned?: boolean }
  ) => void;
  closeTab: (projectId: Id<'projects'>, fileId: Id<'files'>) => void;
  closeAllTabs: (projectId: Id<'projects'>) => void;
  setActiveTab: (projectId: Id<'projects'>, fileId: Id<'files'>) => void;
}

export const useEditorStore = create<EditorStore>()((set, get) => ({
  tabs: {},

  getTabState: projectId => {
    return get().tabs[projectId] ?? defaultTabState;
  },

  openFile: (projectId, fileId, options = {}) => {
    const pinned = options.pinned ?? false;
    const state = get().tabs[projectId] ?? defaultTabState;
    const { openTabs, previewTabId } = state;
    const isOpen = openTabs.includes(fileId);

    // Case 1: Opening a new file in preview mode (replace existing preview tab if present)
    if (!isOpen && !pinned) {
      const newTabs = previewTabId
        ? openTabs.map(id => (id === previewTabId ? fileId : id))
        : [...openTabs, fileId];

      set(s => ({
        tabs: {
          ...s.tabs,
          [projectId]: {
            openTabs: newTabs,
            activeTabId: fileId,
            previewTabId: fileId,
          },
        },
      }));
      return;
    }

    // Case 2: Opening a new file in pinned mode
    if (!isOpen && pinned) {
      set(s => ({
        tabs: {
          ...s.tabs,
          [projectId]: {
            ...state,
            openTabs: [...openTabs, fileId],
            activeTabId: fileId,
          },
        },
      }));
      return;
    }

    // Case 3: File is already open - activate it and convert preview tab to pinned if pinned = true
    const shouldPin = pinned && previewTabId === fileId;
    set(s => ({
      tabs: {
        ...s.tabs,
        [projectId]: {
          ...state,
          activeTabId: fileId,
          previewTabId: shouldPin ? null : previewTabId,
        },
      },
    }));
  },

  closeTab: (projectId, fileId) => {
    const state = get().tabs[projectId] ?? defaultTabState;
    const { openTabs, activeTabId, previewTabId } = state;
    const tabIndex = openTabs.indexOf(fileId);

    if (tabIndex === -1) return;

    const newTabs = openTabs.filter(id => id !== fileId);

    let newActiveTabId = activeTabId;
    if (activeTabId === fileId) {
      if (newTabs.length === 0) {
        newActiveTabId = null;
      } else if (tabIndex >= newTabs.length) {
        newActiveTabId = newTabs[newTabs.length - 1];
      } else {
        newActiveTabId = newTabs[tabIndex];
      }
    }

    set(s => ({
      tabs: {
        ...s.tabs,
        [projectId]: {
          openTabs: newTabs,
          activeTabId: newActiveTabId,
          previewTabId: previewTabId === fileId ? null : previewTabId,
        },
      },
    }));
  },

  closeAllTabs: projectId => {
    set(s => ({
      tabs: {
        ...s.tabs,
        [projectId]: defaultTabState,
      },
    }));
  },

  setActiveTab: (projectId, fileId) => {
    const state = get().tabs[projectId] ?? defaultTabState;
    set(s => ({
      tabs: {
        ...s.tabs,
        [projectId]: {
          ...state,
          activeTabId: fileId,
        },
      },
    }));
  },
}));
