import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CreateDeliveryNote from './components/CreateDeliveryNote';
import PrintView from './components/PrintView';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [editingNote, setEditingNote] = useState(null);
  const [printNote, setPrintNote] = useState(null);

  const handleEdit = (note) => {
    setEditingNote(note);
    setCurrentView('edit');
  };

  const handlePrint = (note) => {
    setPrintNote(note);
  };

  const handleViewChange = (view) => {
    if (view !== 'edit') {
      setEditingNote(null);
    }
    setCurrentView(view);
  };

  return (
    <>
      <Layout currentView={currentView === 'edit' ? 'create' : currentView} onViewChange={handleViewChange}>
        {currentView === 'dashboard' && (
          <Dashboard 
            onViewChange={handleViewChange} 
            onPrint={handlePrint} 
            onEdit={handleEdit}
          />
        )}
        {(currentView === 'create' || currentView === 'edit') && (
          <CreateDeliveryNote 
            initialData={editingNote}
            onSuccess={() => handleViewChange('dashboard')}
            onCancel={() => handleViewChange('dashboard')}
          />
        )}
      </Layout>

      {printNote && (
        <PrintView 
          note={printNote} 
          onClose={() => setPrintNote(null)} 
        />
      )}
    </>
  );
}

export default App;
