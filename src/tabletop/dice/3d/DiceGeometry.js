
const PHI = (1 + Math.sqrt(5)) / 2;

const vertices = [
    [-1, PHI, 0], [1, PHI, 0],
    [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI],
    [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1],
    [-PHI, 0, -1], [-PHI, 0, 1]
];

function subtract(a, b) {
    return [
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2]
    ];
}

function cross(a, b) {
    return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ];
}

function normalize(v) {
    const length = Math.hypot(...v);

    return v.map(value => value / length);
}

function dot(a, b) {
    return a[0] * b[0] +
        a[1] * b[1] +
        a[2] * b[2];
}

function distanceSquared(a, b) {
    return (
        (a[0] - b[0]) ** 2 +
        (a[1] - b[1]) ** 2 +
        (a[2] - b[2]) ** 2
    );
}

export function createD20Geometry() {
    const faces = [];

    // Each edge of this icosahedron has length 2.
    for (let i = 0; i < vertices.length; i++) {
        for (let j = i + 1; j < vertices.length; j++) {
            for (let k = j + 1; k < vertices.length; k++) {
                const a = vertices[i];
                const b = vertices[j];
                const c = vertices[k];

                if (
                    Math.abs(distanceSquared(a, b) - 4) > 0.001 ||
                    Math.abs(distanceSquared(b, c) - 4) > 0.001 ||
                    Math.abs(distanceSquared(c, a) - 4) > 0.001
                ) {
                    continue;
                }

                const center = [
                    (a[0] + b[0] + c[0]) / 3,
                    (a[1] + b[1] + c[1]) / 3,
                    (a[2] + b[2] + c[2]) / 3
                ];

                let normal = normalize(
                    cross(subtract(b, a), subtract(c, a))
                );

                let indices = [i, j, k];

                // Ensure normals point outward.
                if (dot(normal, center) < 0) {
                    indices = [i, k, j];
                    normal = normal.map(value => -value);
                }

                faces.push({
                    indices,
                    center,
                    normal,
                    value: faces.length + 1
                });
            }
        }
    }

    return {
        vertices,
        faces
    };
}
