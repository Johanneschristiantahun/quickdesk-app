import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import StatCard from '../components/StatCard';
import TicketTable from '../components/TicketTable';
import { 
  Layers, 
  Clock, 
  Activity, 
  CheckCircle2, 
  PlusCircle, 
  Star,
  BookOpen
} from 'lucide-react';
import '../styles/Dashboard.css';

/**
 * ============================================================================
 * Komponen: DashboardPage (Pusat Monitoring & Analitik Tiket IT)
 * ----------------------------------------------------------------------------
 * Capstone Project: QuickDesk (Kelompok 12)
 * ============================================================================
 */

export default function DashboardPage() {
  const { currentUser, isAdmin } = useAuth();
  const { tickets, updateTicketStatus, assignTechnician } = useTickets();

  // Scoping data: Admin melihat semua tiket, User melihat miliknya sendiri
  const visibleTickets = isAdmin
    ? tickets
    : tickets.filter((t) => t.authorUsername === currentUser?.username);

  // Perhitungan Metrik Kuantitatif
  const totalCount = visibleTickets.length;
  const openCount = visibleTickets.filter((t) => t.status === 'OPEN').length;
  const inProgressCount = visibleTickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const resolvedCount = visibleTickets.filter((t) => t.status === 'RESOLVED').length;

  // Hitung Skor Rata-rata Kepuasan Bintang (CSAT) dari tiket yang sudah selesai & dinilai
  const ratedTickets = visibleTickets.filter((t) => t.rating && t.rating > 0);
  const avgRating = ratedTickets.length > 0
    ? (ratedTickets.reduce((acc, t) => acc + t.rating, 0) / ratedTickets.length).toFixed(1)
    : '5.0';

  return (
    <div className="dashboard-container">
      {/* Header Halaman */}
      <div className="page-header-block">
        <div className="header-meta">
          <h1 className="page-heading">
            {isAdmin ? 'Pusat Operasional IT Helpdesk' : 'Dashboard Layanan Kendala IT'}
          </h1>
          <p className="page-subheading">
            {isAdmin
              ? 'Monitoring antrean tiket kendala teknis seluruh kampus, alokasi teknisi, dan performa SLA.'
              : 'Status pemantauan laporan kendala teknis yang Anda ajukan di dalam sistem.'}
          </p>
        </div>

        <div className="header-actions">
          {!isAdmin && (
            <>
              <Link to="/faq" className="btn-action-secondary">
                <BookOpen size={14} />
                <span>Pusat Bantuan FAQ</span>
              </Link>
              <Link to="/create-ticket" className="btn-action-primary">
                <PlusCircle size={15} strokeWidth={2} />
                <span>Ajukan Tiket Baru</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Grid Kartu Metrik Kuantitatif */}
      <section className="metrics-grid" aria-label="Ringkasan Metrik Tiket">
        <StatCard
          title={isAdmin ? 'TOTAL TIKET KAMPUS' : 'TIKET DIAJUKAN'}
          value={totalCount}
          icon={<Layers size={18} strokeWidth={2} />}
          subtitle="Total catatan dalam antrean"
        />
        <StatCard
          title="MENUNGGU (OPEN)"
          value={openCount}
          icon={<Clock size={18} strokeWidth={2} />}
          subtitle="Menunggu antrean teknisi"
        />
        <StatCard
          title="DALAM PROSES"
          value={inProgressCount}
          icon={<Activity size={18} strokeWidth={2} />}
          subtitle="Sedang proses perbaikan"
        />
        <StatCard
          title="SELESAI (RESOLVED)"
          value={resolvedCount}
          icon={<CheckCircle2 size={18} strokeWidth={2} />}
          subtitle="Kendala tuntas diselesaikan"
        />
        <StatCard
          title="KEPUASAN (CSAT)"
          value={avgRating}
          unit="/ 5.0"
          icon={<Star size={18} strokeWidth={2} fill="currentColor" />}
          subtitle={`Dari ${ratedTickets.length} tiket dinilai`}
        />
      </section>

      {/* Section Tabel Tiket Interaktif */}
      <section className="table-card-section" aria-label="Daftar Antrean Tiket">
        <div className="table-card-header">
          <div>
            <h2 className="table-card-title">
              {isAdmin ? 'Antrean Seluruh Tiket Layanan' : 'Daftar Tiket Kendala Saya'}
            </h2>
            <p className="table-card-desc">
              Menampilkan {visibleTickets.length} tiket dalam antrean.
            </p>
          </div>
        </div>

        <TicketTable
          tickets={visibleTickets}
          isAdmin={isAdmin}
          onStatusChange={updateTicketStatus}
          onAssignTechnician={assignTechnician}
        />
      </section>
    </div>
  );
}
