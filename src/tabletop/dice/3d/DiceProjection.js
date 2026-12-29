
export function rotatePoint(point, rotation) {
    let [x, y, z] = point;

    // X rotation
    let cos = Math.cos(rotation.x);
    let sin = Math.sin(rotation.x);

    let nextY = y * cos - z * sin;
    let nextZ = y * sin + z * cos;

    y = nextY;
    z = nextZ;

    // Y rotation
    cos = Math.cos(rotation.y);
    sin = Math.sin(rotation.y);

    let nextX = x * cos + z * sin;
    nextZ = -x * sin + z * cos;

    x = nextX;
    z = nextZ;

    // Z rotation
    cos = Math.cos(rotation.z);
    sin = Math.sin(rotation.z);

    nextX = x * cos - y * sin;
    nextY = x * sin + y * cos;

    return [nextX, nextY, z];
}

export function projectPoint(point) {
    const cameraDirection = [0, 0.42, 0.907];
    const cameraUp = [0, 0.907, -0.42];

    const depth =
        point[0] * cameraDirection[0] +
        point[1] * cameraDirection[1] +
        point[2] * cameraDirection[2];

    const vertical =
        point[0] * cameraUp[0] +
        point[1] * cameraUp[1] +
        point[2] * cameraUp[2];

    const distance = 6 - depth;
    const scale = 230 / distance;

    return {
        x: point[0] * scale,
        y: -vertical * scale,
        depth,
        scale
    };
}

export function dotProduct(a, b) {
    return (
        a[0] * b[0] +
        a[1] * b[1] +
        a[2] * b[2]
    );
}

export function shadeColor(color, brightness) {
    const r = (color >> 16) & 255;
    const g = (color >> 8) & 255;
    const b = color & 255;

    const factor = Math.max(0.25, Math.min(brightness, 1));

    const red = Math.round(r * factor);
    const green = Math.round(g * factor);
    const blue = Math.round(b * factor);

    return (red << 16) | (green << 8) | blue;
}
