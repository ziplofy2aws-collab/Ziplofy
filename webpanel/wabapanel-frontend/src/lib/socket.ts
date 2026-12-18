import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
let hasConnectedBefore = false;

// Room membership is lost on every socket reconnect, so track joined rooms
// here and re-join them in the connect handler.
const joinedWorkspaces = new Set<string>();
const joinedConversations = new Set<string>();

// Views register resync callbacks: after a reconnect, events emitted while the
// socket was down were missed, so open views must silently refresh.
const reconnectListeners = new Set<() => void>();

export const getSocket = (): Socket | null => socket;

export const onSocketReconnect = (cb: () => void): (() => void) => {
  reconnectListeners.add(cb);
  return () => { reconnectListeners.delete(cb); };
};

export const connectSocket = (token: string): Socket => {
  if (socket) {
    if (!socket.connected) socket.connect();
    return socket;
  }

  const socketUrl =
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    (typeof window !== 'undefined'
      ? (['localhost', '127.0.0.1'].includes(window.location.hostname) ? 'http://localhost:5001' : window.location.origin)
      : 'http://localhost:5001');

  socket = io(socketUrl, {
    path: process.env.NEXT_PUBLIC_SOCKET_PATH || '/socket.io',
    auth: { token },
    transports: ['websocket', 'polling'],
    // Never give up: a CRM panel stays open all day, and a capped retry count
    // leaves the socket permanently dead after a deploy or network outage.
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
  });

  socket.on('connect', () => {
    const isReconnect = hasConnectedBefore;
    hasConnectedBefore = true;
    joinedWorkspaces.forEach((id) => socket?.emit('join_workspace', id));
    joinedConversations.forEach((id) => socket?.emit('join_conversation', id));
    if (isReconnect) {
      reconnectListeners.forEach((cb) => { try { cb(); } catch { /* noop */ } });
    }
    console.log('Socket connected');
  });
  socket.on('disconnect', () => console.log('Socket disconnected'));
  socket.on('connect_error', (err) => console.error('Socket error:', err.message));

  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
  hasConnectedBefore = false;
  joinedWorkspaces.clear();
  joinedConversations.clear();
};

export const joinWorkspace = (workspaceId: string) => {
  if (!workspaceId) return;
  joinedWorkspaces.add(workspaceId);
  socket?.emit('join_workspace', workspaceId);
};

export const leaveWorkspace = (workspaceId: string) => {
  joinedWorkspaces.delete(workspaceId);
  socket?.emit('leave_workspace', workspaceId);
};

export const joinConversation = (conversationId: string) => {
  if (!conversationId) return;
  joinedConversations.add(conversationId);
  socket?.emit('join_conversation', conversationId);
};

export const leaveConversation = (conversationId: string) => {
  joinedConversations.delete(conversationId);
  socket?.emit('leave_conversation', conversationId);
};

export const emitTyping = (conversationId: string, isTyping: boolean) => {
  socket?.emit(isTyping ? 'typing_start' : 'typing_stop', { conversationId });
};
