let io;

const setSocket = (socketIO) => {
  io = socketIO;
};

const getSocket = () => {
  return io;
};

module.exports = {
  setSocket,
  getSocket,
};