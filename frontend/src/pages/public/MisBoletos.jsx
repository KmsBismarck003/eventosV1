import { useState, useEffect } from 'react';
import { boletosAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { Ticket, Download, QrCode } from 'lucide-react';

const MisBoletos = () => {
  const [boletos, setBoletos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarBoletos();
  }, []);

  const cargarBoletos = async () => {
    try {
      const response = await boletosAPI.getMisBoletos();
      setBoletos(response.data);
    } catch (error) {
      toast.error('Error al cargar boletos');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-12">Cargando...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Mis Boletos</h1>
      
      {boletos.length === 0 ? (
        <div className="text-center py-12 card">
          <Ticket className="mx-auto text-gray-400" size={64} />
          <p className="mt-4 text-gray-600">No tienes boletos aún</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {boletos.map((boleto) => (
            <div key={boleto.id} className="card">
              <h3 className="font-bold text-lg mb-2">{boleto.evento_nombre}</h3>
              <p className="text-sm text-gray-600">Zona: {boleto.zona_nombre}</p>
              <p className="text-sm text-gray-600">
                Fecha: {new Date(boleto.evento_fecha).toLocaleDateString()}
              </p>
              <div className="mt-4">
                <img 
                  src={boleto.codigo_qr} 
                  alt="QR Code" 
                  className="w-32 h-32 mx-auto"
                />
              </div>
              <span className={`badge mt-4 ${boleto.estado === 'pagado' ? 'badge-success' : 'badge-warning'}`}>
                {boleto.estado}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MisBoletos;
