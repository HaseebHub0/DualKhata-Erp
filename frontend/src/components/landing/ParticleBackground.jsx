import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const ParticleMesh = () => {
    const ref = useRef();

    // Generate random points
    const [positions, colors] = useMemo(() => {
        const count = 1500;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            // Random position in a sphere-ish shape but wide
            positions[i * 3] = (Math.random() - 0.5) * 15;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

            // Blue to Violet colors (more subtle for light mode)
            const isViolet = Math.random() > 0.5;
            if (isViolet) {
                colors[i * 3] = 0.42;     // R
                colors[i * 3 + 1] = 0.28; // G
                colors[i * 3 + 2] = 1.0;  // B
            } else {
                colors[i * 3] = 0.2;      // R
                colors[i * 3 + 1] = 0.5;  // G
                colors[i * 3 + 2] = 1.0;  // B
            }
        }
        return [positions, colors];
    }, []);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        // Subtle breathing/moving animation
        ref.current.rotation.y = t * 0.02;
        ref.current.rotation.x = t * 0.01;

        // Mouse parallax
        const mouseX = state.mouse.x * 0.2;
        const mouseY = state.mouse.y * 0.2;
        ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, mouseX, 0.1);
        ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, mouseY, 0.1);
    });

    return (
        <group rotation={[0, 0, Math.PI / 4]}>
            <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    vertexColors
                    size={0.03}
                    sizeAttenuation={true}
                    depthWrite={false}
                    blending={THREE.NormalBlending}
                    opacity={0.4}
                />
            </Points>
        </group>
    );
};

const ParticleBackground = () => {
    return (
        <div className="absolute inset-0 z-0 bg-white pointer-events-none">
            {/* CSS Gradient overlay for mobile fallback or depth */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-white opacity-50" />

            <Canvas
                camera={{ position: [0, 0, 5], fov: 60 }}
                style={{ background: 'transparent' }}
            >
                <ambientLight intensity={0.5} />
                <ParticleMesh />
            </Canvas>
        </div>
    );
};

export default ParticleBackground;
