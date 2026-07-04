import React, { useRef, useState, useEffect } from 'react';
import { Palette, Trash, Download, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DrawingCanvas = ({ onInsertImage, onClose }) => {
  const canvasRef = useRef(null);
  const { showToast } = useApp();
  const [color, setColor] = useState('#0f172a');
  const [lineWidth, setLineWidth] = useState(2);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Clear canvas with white background (crucial for exports to print stylesheets)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleInsert = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onInsertImage(dataUrl);
    showToast('🎨 Image inserted successfully!');
    onClose();
  };

  // Preset Drawing Generators
  const drawTrianglePreset = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;

    ctx.beginPath();
    ctx.moveTo(150, 60);  // Top point
    ctx.lineTo(60, 240);  // Bottom Left
    ctx.lineTo(240, 240); // Bottom Right
    ctx.closePath();
    ctx.stroke();
  };

  const drawCoordinateAxes = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;

    // Y Axis
    ctx.beginPath();
    ctx.moveTo(150, 20);
    ctx.lineTo(150, 280);
    // Y Arrows
    ctx.moveTo(145, 25); ctx.lineTo(150, 20); ctx.lineTo(155, 25);
    ctx.moveTo(145, 275); ctx.lineTo(150, 280); ctx.lineTo(155, 275);
    
    // X Axis
    ctx.moveTo(20, 150);
    ctx.lineTo(280, 150);
    // X Arrows
    ctx.moveTo(25, 145); ctx.lineTo(20, 150); ctx.lineTo(25, 155);
    ctx.moveTo(275, 145); ctx.lineTo(280, 150); ctx.lineTo(275, 155);
    ctx.stroke();

    ctx.font = '10px sans-serif';
    ctx.fillStyle = color;
    ctx.fillText('Y', 155, 30);
    ctx.fillText('X', 270, 142);
    ctx.fillText('(0,0)', 155, 162);
  };

  const drawAtomicBohrModel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;

    const cx = 150;
    const cy = 150;

    // Nucleus core circle
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.stroke();

    // Orbit 1
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.stroke();

    // Orbit 2
    ctx.beginPath();
    ctx.arc(cx, cy, 90, 0, Math.PI * 2);
    ctx.stroke();

    // Orbit 1 electrons
    ctx.fillStyle = '#3b82f6';
    const drawElectron = (x, y) => {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    drawElectron(cx + 50, cy);
    drawElectron(cx - 50, cy);

    // Orbit 2 electrons
    drawElectron(cx, cy + 90);
    drawElectron(cx, cy - 90);
    drawElectron(cx + 64, cy + 64);
    drawElectron(cx - 64, cy - 64);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15,23,42,0.4)',
        backdropFilter: 'blur(3px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          padding: '24px',
          background: 'white',
          borderRadius: '16px',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--border-color)',
          textAlign: 'left',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold' }}>🎨 Vector Diagram Canvas</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
              Sketch math shapes or science diagrams.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            ✕
          </button>
        </div>

        {/* Toolbar parameters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Palette className="w-4 h-4 text-slate-400" />
            {['#0f172a', '#e11d48', '#2563eb', '#16a34a'].map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{
                  width: '20px',
                  height: '20px',
                  background: c,
                  borderRadius: '50%',
                  border: color === c ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)' }}>Weight:</span>
            <input
              type="range"
              min="1"
              max="8"
              value={lineWidth}
              onChange={(e) => setLineWidth(parseInt(e.target.value))}
              style={{ width: '80px', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '11px', fontWeight: 'bold', width: '12px' }}>{lineWidth}</span>
          </div>

          {/* Preset Buttons */}
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              onClick={drawTrianglePreset}
              className="toolbar-action-btn btn-primary-outline"
              style={{ padding: '4px 8px', fontSize: '10.5px' }}
            >
              △ Triangle
            </button>
            <button
              onClick={drawCoordinateAxes}
              className="toolbar-action-btn btn-primary-outline"
              style={{ padding: '4px 8px', fontSize: '10.5px' }}
            >
              📈 Axes
            </button>
            <button
              onClick={drawAtomicBohrModel}
              className="toolbar-action-btn btn-primary-outline"
              style={{ padding: '4px 8px', fontSize: '10.5px' }}
            >
              ⚛️ Bohr Atom
            </button>
          </div>

        </div>

        {/* Canvas pad */}
        <canvas
          ref={canvasRef}
          width={480}
          height={300}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          style={{
            border: '2px solid var(--border-color)',
            borderRadius: '8px',
            background: 'white',
            cursor: 'crosshair',
            margin: '0 auto',
            display: 'block',
            maxWidth: '100%'
          }}
        />

        {/* Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
          <button
            onClick={handleClear}
            style={{
              padding: '8px 14px',
              fontSize: '12px',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              background: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontWeight: '600'
            }}
          >
            <Trash className="w-3.5 h-3.5" /> Clear Pad
          </button>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={onClose}
              style={{
                padding: '8px 14px',
                fontSize: '12px',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                background: 'none',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleInsert}
              style={{
                padding: '8px 16px',
                fontSize: '12px',
                border: 'none',
                borderRadius: '8px',
                background: 'var(--primary)',
                color: 'white',
                cursor: 'pointer',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Sparkles className="w-3.5 h-3.5" /> Insert Diagram
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
