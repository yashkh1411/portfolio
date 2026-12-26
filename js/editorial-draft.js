(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = document.querySelectorAll('.statement, .case-copy, .proof, .about-copy, .contact');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('seen'); observer.unobserve(entry.target);
    }
  }, { threshold: 0.06 });
  items.forEach(item => {
    if (item.getBoundingClientRect().top < innerHeight) return;
    item.classList.add('reveal', 'ready');
    observer.observe(item);
  });
})();
