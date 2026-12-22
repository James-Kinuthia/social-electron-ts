type Listener = () => void;
let listener: Listener | null = null;

export const auth_events = {
    on_expired: (fn: Listener) => (listener = fn),
    emit: () => { listener?.() }
};