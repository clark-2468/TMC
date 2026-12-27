function tmcNativePane(root, owner) {
 if (owner) owner._register(br.ignoreTarget(root));
 root.tabIndex = 0;
 root.style.overscrollBehavior = 'contain';
 root.addEventListener('wheel', event => {
  if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
 }, {passive:true});
 return root;
}
