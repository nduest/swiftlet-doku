// Honeycomb: hexagons with upright walls. Every line runs up the plate without a stop: it follows one column of cells and
// shares each upright wall with its neighbour, side by side. No line crosses another.
swiftlet.plugin({
  id: "honeycomb",
  name: "Honeycomb",
  version: "1.0",
  author: "Swiftlet",
  infill: {
    lines({ minX, minY, maxX, maxY, pitch, width }) {
      // Two slanted and two upright sides per cell (area 3√3/2 · side²). The slanted ones end beside the shared wall, so they
      // are shorter: once more with their real length.
      const area = 1.5 * Math.sqrt(3), d = width / 2;
      let side = 4 / area * pitch;
      side = pitch * 2 * (side + Math.hypot(Math.sqrt(3) / 2 * side - width, side / 2)) / (area * side);
      const cell = Math.sqrt(3) * side, row = 1.5 * side;
      const lines = [];
      for (let i = Math.floor(minX / cell) - 1; i * cell <= maxX + cell; i++) {
        for (const way of [1, -1]) { // from the shared wall to the right, and to the left
          const line = [];
          for (let r = Math.floor(minY / row) - 1; r * row <= maxY + row; r++) {
            const x = r % 2 == 0 ? i * cell + way * d : (i + way / 2) * cell - way * d;
            line.push([x, r * row], [x, r * row + side]);
          }
          lines.push(line);
        }
      }
      return lines;
    },
  },
});
