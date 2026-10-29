import React, { useState } from 'react';
import { FaFileImport, FaFileExport } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { api, authHeaders, isAdmin, errorMessage } from '../lib/api';
import { contactsToCSV, csvToContacts, downloadFile } from '../lib/contacts';
import './pages.css';

const ImportExport = () => {
  const admin = isAdmin();
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState(null);

  const handleImport = async () => {
    if (!file) return toast.error('Please choose a CSV file first.');

    setImporting(true);
    setResult(null);
    try {
      const text = await file.text();
      const rows = csvToContacts(text).filter((r) => r.firstName && r.email && r.phone);
      if (rows.length === 0) {
        toast.error('No valid rows found. Columns needed: Name (or First/Last Name), Email, Phone.');
        return;
      }

      let imported = 0;
      let failed = 0;
      // Sequential so the backend is not flooded and failures are easy to count
      for (const row of rows) {
        try {
          await api.post('/contacts', row, { headers: authHeaders() });
          imported++;
        } catch {
          failed++;
        }
      }

      setResult({ imported, failed, total: rows.length });
      if (failed === 0) toast.success(`${imported} contacts imported`);
      else toast.warn(`${imported} imported, ${failed} failed`);
      setFile(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Import failed'));
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data } = await api.get('/contacts', { headers: authHeaders() });
      if (!data.length) return toast.info('There are no contacts to export.');
      const date = new Date().toISOString().slice(0, 10);
      downloadFile(`contacts-${date}.csv`, contactsToCSV(data));
      toast.success(`Exported ${data.length} contacts`);
    } catch (err) {
      toast.error(errorMessage(err, 'Export failed'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Import / Export Contacts</h1>
          <p className="sub">Manage your contacts data easily.</p>
        </div>
      </div>

      <div className="two-cards">
        {admin && (
          <section className="card io-card">
            <div className="io-head">
              <div className="io-icon"><FaFileImport /></div>
              <div>
                <h3>Import Contacts</h3>
                <p className="muted">Upload a CSV file to import contacts.</p>
              </div>
            </div>

            <div className="file-picker">
              <label className="btn btn-outline" htmlFor="csv-input" style={{ cursor: 'pointer' }}>
                Choose File
              </label>
              <input
                id="csv-input"
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                  setResult(null);
                }}
              />
              <span className="file-name">{file ? file.name : 'No file chosen'}</span>
            </div>

            <button type="button" className="btn btn-primary" onClick={handleImport} disabled={!file || importing}>
              {importing ? 'Importing...' : 'Import Contacts'}
            </button>

            {result && (
              <div className={`result-box ${result.failed ? 'result-warn' : 'result-ok'}`}>
                {result.imported} of {result.total} contacts imported.
                {result.failed > 0 && ` ${result.failed} rows failed.`}
              </div>
            )}

            <span className="hint">
              Supported format: CSV. Columns: Name (or First Name, Last Name), Email, Phone, Address, Category, Notes.
            </span>
          </section>
        )}

        <section className="card io-card">
          <div className="io-head">
            <div className="io-icon"><FaFileExport /></div>
            <div>
              <h3>Export Contacts</h3>
              <p className="muted">Download all your contacts as a CSV file.</p>
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={handleExport} disabled={exporting}>
            {exporting ? 'Preparing...' : 'Export Contacts'}
          </button>
        </section>
      </div>
    </div>
  );
};

export default ImportExport;
