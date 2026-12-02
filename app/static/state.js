const listeners = new Set();

export const state = {
  devices: [],
  current: null,
  tab: "sum",
  groupExpanded: {},
};

export function setState(patch) {
  Object.assign(state, patch);
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setDevices(list) {
  const byGroup = {};
  list.forEach((d) => (byGroup[d.group] = true));
  setState({ devices: list, groupExpanded: { ...byGroup, ...state.groupExpanded } });
  if (!state.current && list.length) setState({ current: list[0] });
}

export function setCurrent(dev) { setState({ current: dev }); }
export function setTab(tab)      { setState({ tab }); }

export function toggleGroup(g) {
  const map = { ...state.groupExpanded, [g]: !state.groupExpanded[g] };
  setState({ groupExpanded: map });
}