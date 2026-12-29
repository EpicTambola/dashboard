/** Starts several attachment downloads; a short gap stops the browser cancelling earlier ones. */
export async function downloadAll(urls) {
  for (const url of urls) {
    const link = document.createElement('a');
    link.href = url;
    link.download = '';
    document.body.append(link);
    link.click();
    link.remove();
    await new Promise((done) => setTimeout(done, 600));
  }
}
