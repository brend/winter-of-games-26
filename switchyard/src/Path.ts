export class Path {
  private readonly path2d: Path2D;
  private readonly svgPath: SVGPathElement;

  constructor(svgPathDescription: string) {
    this.path2d = new Path2D(svgPathDescription);
    this.svgPath = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    this.svgPath.setAttribute("d", svgPathDescription);
  }

  pointAtDistance(distance: number): { x: number; y: number } {
    // const length = this.svgPath.getTotalLength();
    return this.svgPath.getPointAtLength(distance);
  }

  stroke(ctx: CanvasRenderingContext2D): void {
    ctx.stroke(this.path2d);
  }
}
