import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    DOT_LIMIT,
    latLonToCartesian,
    cartesianToLatLon,
    getOrthonormalBasis,
    snapToLimitCircle,
    calculateVerticesCD,
    getAngularDistance
} from '../math.js';

const EDGE_ANGLE = Math.acos(-1 / 3) * (180 / Math.PI); // about 109.4712 degrees

const dot = (p, q) => p.x * q.x + p.y * q.y + p.z * q.z;
const near = (actual, expected, tolerance = 1e-9) =>
    assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${expected}, got ${actual}`);

// Points spread over the globe, including both poles and the date line
const PLACES = [
    [0, 0], [90, 0], [-90, 0], [0, 180], [0, 90], [0, -90],
    [51.5, -0.1], [-33.9, 151.2], [64.7, 177.5], [-54.8, -68.3]
].map(([lat, lon]) => ({ lat, lon, point: latLonToCartesian(lat, lon) }));

function assertRegular(vertices) {
    for (let i = 0; i < 4; i++) {
        near(dot(vertices[i], vertices[i]), 1);
        for (let j = i + 1; j < 4; j++) {
            near(getAngularDistance(vertices[i], vertices[j]), EDGE_ANGLE, 1e-6);
        }
    }
}

test('latitude and longitude survive a round trip', () => {
    for (const { lat, lon, point } of PLACES) {
        const result = cartesianToLatLon(point.x, point.y, point.z);
        near(result.lat, lat, 1e-6);
        if (Math.abs(lat) === 90) continue; // longitude means nothing at a pole
        const difference = Math.abs(result.lon - lon) % 360;
        near(Math.min(difference, 360 - difference), 0, 1e-6);
    }
});

test('the basis is orthonormal and perpendicular to its vector', () => {
    for (const { point } of PLACES) {
        const { e1, e2 } = getOrthonormalBasis(point);
        near(dot(e1, e1), 1);
        near(dot(e2, e2), 1);
        near(dot(e1, e2), 0);
        near(dot(e1, point), 0);
        near(dot(e2, point), 0);
    }
});

test('snapping always lands on the limit circle', () => {
    for (const { point: A } of PLACES) {
        for (const { point: target } of PLACES) { // includes target === A and its opposite
            const B = snapToLimitCircle(A, target);
            near(dot(B, B), 1);
            near(dot(A, B), DOT_LIMIT);
        }
    }
});

test('A and a snapped B always give a regular tetrahedron', () => {
    for (const { point: A } of PLACES) {
        for (const { point: target } of PLACES) {
            const B = snapToLimitCircle(A, target);
            const { C, D } = calculateVerticesCD(A, B);
            assertRegular([A, B, C, D]);
        }
    }
});

test('a target very close to A still gives a regular tetrahedron', () => {
    const A = latLonToCartesian(8.25, -83.02);
    const B = snapToLimitCircle(A, latLonToCartesian(8.26, -83.01));
    const { C, D } = calculateVerticesCD(A, B);
    assertRegular([A, B, C, D]);
});
