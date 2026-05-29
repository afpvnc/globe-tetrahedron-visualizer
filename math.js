/**
 * Mathematical core for the 3D Globe & Tetrahedron Visualizer.
 * Provides functions for coordinate systems, snapping, and tetrahedron geometry.
 */

export const RC = Math.sqrt(8) / 3; // Radius of the tetrahedron circle relative to unit sphere (approx 0.942809)
export const DOT_LIMIT = -1/3;      // Dot product between any two vertices of inscribed regular tetrahedron

/**
 * Converts Geographic (Lat/Lon) coordinates to Cartesian 3D coordinates.
 * Matches standard UV/spherical projection used in Three.js.
 * @param {number} lat - Latitude in degrees [-90, 90]
 * @param {number} lon - Longitude in degrees [-180, 180]
 * @returns {{x: number, y: number, z: number}}
 */
export function latLonToCartesian(lat, lon) {
    const latRad = (lat * Math.PI) / 180;
    const lonRad = (lon * Math.PI) / 180;
    
    return {
        x: Math.cos(latRad) * Math.cos(lonRad),
        y: Math.sin(latRad),
        z: -Math.cos(latRad) * Math.sin(lonRad)
    };
}

/**
 * Converts Cartesian 3D coordinates on a unit sphere to Geographic (Lat/Lon) coordinates.
 * Matches standard UV/spherical projection used in Three.js.
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @returns {{lat: number, lon: number}}
 */
export function cartesianToLatLon(x, y, z) {
    const d = Math.sqrt(x*x + y*y + z*z);
    const nx = x / d;
    const ny = y / d;
    const nz = z / d;

    const lat = Math.asin(ny) * (180 / Math.PI);
    const lon = -Math.atan2(nz, nx) * (180 / Math.PI);

    return { lat, lon };
}

/**
 * Generates an orthonormal basis in the plane perpendicular to vector A.
 * Used to construct and project onto the limit circle.
 * @param {{x: number, y: number, z: number}} A - Unit vector
 * @returns {{e1: {x:number,y:number,z:number}, e2: {x:number,y:number,z:number}}}
 */
export function getOrthonormalBasis(A) {
    // Find a vector not collinear with A
    let temp = { x: 1, y: 0, z: 0 };
    if (Math.abs(A.x) > 0.9) {
        temp = { x: 0, y: 1, z: 0 };
    }
    
    // e1 = temp - A * (temp . A)
    const dot = temp.x * A.x + temp.y * A.y + temp.z * A.z;
    let e1 = {
        x: temp.x - A.x * dot,
        y: temp.y - A.y * dot,
        z: temp.z - A.z * dot
    };
    
    // Normalize e1
    const lenE1 = Math.sqrt(e1.x*e1.x + e1.y*e1.y + e1.z*e1.z);
    e1 = { x: e1.x / lenE1, y: e1.y / lenE1, z: e1.z / lenE1 };
    
    // e2 = A x e1 (cross product)
    const e2 = {
        x: A.y * e1.z - A.z * e1.y,
        y: A.z * e1.x - A.x * e1.z,
        z: A.x * e1.y - A.y * e1.x
    };
    
    return { e1, e2 };
}

/**
 * Snaps a 3D target point Q on the sphere to the closest point on the limit circle of vector A.
 * @param {{x: number, y: number, z: number}} A - Unit vector representing the first point
 * @param {{x: number, y: number, z: number}} Q - Unit vector representing the click/hover target
 * @returns {{x: number, y: number, z: number}} Snapped unit vector on the sphere
 */
export function snapToLimitCircle(A, Q) {
    // Vector from center of the circle to the projected point on the plane is Q - A * (A . Q)
    const dotAQ = A.x * Q.x + A.y * Q.y + A.z * Q.z;
    const w = {
        x: Q.x - A.x * dotAQ,
        y: Q.y - A.y * dotAQ,
        z: Q.z - A.z * dotAQ
    };
    
    const lenW = Math.sqrt(w.x*w.x + w.y*w.y + w.z*w.z);
    if (lenW < 1e-6) {
        // Fallback if Q is exactly parallel to A (unlikely)
        const basis = getOrthonormalBasis(A);
        return {
            x: -A.x / 3 + basis.e1.x * RC,
            y: -A.y / 3 + basis.e1.y * RC,
            z: -A.z / 3 + basis.e1.z * RC
        };
    }
    
    // Normalize and scale by circle radius (RC)
    const u = {
        x: (w.x / lenW) * RC,
        y: (w.y / lenW) * RC,
        z: (w.z / lenW) * RC
    };
    
    // Snapped point is -A/3 + u
    return {
        x: -A.x / 3 + u.x,
        y: -A.y / 3 + u.y,
        z: -A.z / 3 + u.z
    };
}

/**
 * Calculates points C and D of the regular tetrahedron given points A and B.
 * Points are returned such that {A, B, C, D} form a regular tetrahedron on a unit sphere.
 * @param {{x: number, y: number, z: number}} A - First vertex
 * @param {{x: number, y: number, z: number}} B - Second vertex (already on the limit circle of A)
 * @returns {{C: {x:number,y:number,z:number}, D: {x:number,y:number,z:number}}}
 */
export function calculateVerticesCD(A, B) {
    // Center of the limit circle is P0 = -A/3
    const p0 = { x: -A.x / 3, y: -A.y / 3, z: -A.z / 3 };
    
    // Vector from circle center to B
    const u = { x: B.x - p0.x, y: B.y - p0.y, z: B.z - p0.z };
    
    // Cross product of A and u (this defines a tangent direction along the circle)
    const AxU = {
        x: A.y * u.z - A.z * u.y,
        y: A.z * u.x - A.x * u.z,
        z: A.x * u.y - A.y * u.x
    };
    
    // Rotate u around A by 120 degrees (-0.5*u + sqrt(3)/2 * (A x u))
    const cos120 = -0.5;
    const sin120 = Math.sqrt(3) / 2;
    
    const uC = {
        x: cos120 * u.x + sin120 * AxU.x,
        y: cos120 * u.y + sin120 * AxU.y,
        z: cos120 * u.z + sin120 * AxU.z
    };
    
    // Rotate u around A by 240 degrees (-0.5*u - sqrt(3)/2 * (A x u))
    const uD = {
        x: cos120 * u.x - sin120 * AxU.x,
        y: cos120 * u.y - sin120 * AxU.y,
        z: cos120 * u.z - sin120 * AxU.z
    };
    
    return {
        C: { x: p0.x + uC.x, y: p0.y + uC.y, z: p0.z + uC.z },
        D: { x: p0.x + uD.x, y: p0.y + uD.y, z: p0.z + uD.z }
    };
}

/**
 * Calculates the angular distance between two vectors.
 * @returns {number} distance in degrees
 */
export function getAngularDistance(v1, v2) {
    const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
    // Clamp to [-1, 1] to prevent NaN
    const clampedDot = Math.max(-1, Math.min(1, dot));
    return Math.acos(clampedDot) * (180 / Math.PI);
}
