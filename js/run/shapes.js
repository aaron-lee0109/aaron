export const fillEllipse = (pen, x, y, radiusX, radiusY, tilt = 0) => {
  pen.beginPath();
  pen.ellipse(x, y, radiusX, radiusY, tilt, 0, Math.PI * 2);
  pen.fill();
};

export const fillCircle = (pen, x, y, radius) => fillEllipse(pen, x, y, radius, radius);

export const fillDome = (pen, x, y, radiusX, radiusY) => {
  pen.beginPath();
  pen.ellipse(x, y, radiusX, radiusY, 0, Math.PI, 0);
  pen.fill();
};

export const strokeLine = (pen, points) => {
  pen.beginPath();
  points.forEach(({ x, y }) => pen.lineTo(x, y));
  pen.stroke();
};
