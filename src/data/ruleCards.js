export const RULE_CARDS = {
  slicer: {
    title: 'Triangulation Rule',
    symbolic: 'Sum = (n − 2) × 180°',
    explanation: 'From one corner of an n-sided polygon, you can draw diagonals to form (n − 2) non-overlapping triangles. Since each triangle holds 180°, the total angle sum is (n − 2) × 180°.'
  },
  exterior: {
    title: 'Exterior Angle Sum',
    symbolic: 'Sum of exterior angles = 360°',
    explanation: 'Walking around the entire perimeter of any convex polygon returns you to your starting heading after exactly one full 360° rotation. Each exterior angle + its interior angle equals 180°.'
  },
  diagonals: {
    title: 'Diagonal Formula',
    symbolic: 'Total = n(n − 3) ÷ 2',
    explanation: 'Each vertex cannot send a diagonal to itself or its two direct neighbors, giving (n − 3) diagonals per vertex. Multiplying by n vertices counts every diagonal from both ends, so divide by 2.'
  },
  regular: {
    title: 'Regular Polygon Angles',
    symbolic: 'Interior = (n − 2) × 180° ÷ n, Exterior = 360° ÷ n',
    explanation: 'A regular polygon has all sides and angles equal. Divide the total interior sum by n to find one corner, or divide 360° by n to find one exterior angle.'
  },
  convex: {
    title: 'Convex vs. Concave',
    symbolic: 'Convex: all < 180° | Concave: reflex > 180°',
    explanation: 'A polygon is convex if all its interior angles are strictly less than 180° and all diagonals remain inside. If any vertex points inward forming a reflex angle (> 180°), it is concave.'
  },
  tiling: {
    title: 'Tessellation Condition',
    symbolic: 'Σ angles around vertex = 360°',
    explanation: 'For regular polygons to tile a flat floor without gaps or overlaps, the sum of the corner angles meeting at each vertex must equal exactly 360°. Triangles (60°×6), squares (90°×4), and hexagons (120°×3) tile alone.'
  }
};
