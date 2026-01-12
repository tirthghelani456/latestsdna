let timer;
const debounce = (fn, time) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    fn();
  }, time);
};

export default debounce;
