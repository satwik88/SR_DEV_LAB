import { mountCherry } from "/js/cherry-tree.js";

const canvas = document.getElementById("cherry");
if (canvas) {
  mountCherry(canvas, "/cherry");
}
