/* Loads Gate Lab into its frame the first time the "05 · Gate Lab" tab is opened */
document.querySelector('[data-tab="gatelab"]').addEventListener('click', function () {
  var frame = document.getElementById('gatelabFrame');
  if (frame.dataset.loaded) return;
  frame.dataset.loaded = '1';
  frame.src = 'gatelab/index.html';
});
