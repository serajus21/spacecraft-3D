/** Shows one plain sentence at the foot of the screen, for trouble that the picture cannot tell. */
export function showNotice(words: string): void {
  const notice = document.createElement('p');
  notice.id = 'notice';
  notice.setAttribute('role', 'status');
  notice.textContent = words;
  document.body.append(notice);
}
