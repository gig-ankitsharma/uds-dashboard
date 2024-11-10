interface GLOBAL_COMMUNICATOR_TYPE {
  notifyTokenExpired: null | (() => void);
}

export const globalCommunicator: GLOBAL_COMMUNICATOR_TYPE = {
  notifyTokenExpired: null,
};
