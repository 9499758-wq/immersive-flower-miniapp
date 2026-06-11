function requestMock(data) {
  return Promise.resolve({
    code: 0,
    message: "success",
    data,
  });
}

function getProducts() {
  return requestMock(getApp().getState().products);
}

function getProductById(id) {
  const product = getApp().getState().products.find((item) => item.id === Number(id));
  return requestMock(product);
}

function getFlowerbed() {
  const state = getApp().getState();
  return requestMock({
    user: state.user,
    seeds: state.flowerSeeds,
    flowerbed: state.flowerbed,
    tasks: state.tasks,
    exchangeCoupons: state.exchangeCoupons,
  });
}

module.exports = {
  getProducts,
  getProductById,
  getFlowerbed,
};
