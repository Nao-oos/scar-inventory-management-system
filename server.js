const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const client = new MongoClient("mongodb://localhost:27017");
//inventario
async function start() {
    await client.connect();
    const db = client.db("Refaccionaria");
    app.get('/inventario', async (req, res) => {
        const datos = await db.collection("inventario").find().toArray();
        res.json(datos);
    });
    app.post('/inventario', async (req, res) => {
        try {
            await
                db.collection("inventario").insertOne(req.body);
            res.json({ ok: true });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });
    //borrar inventario
    app.delete('/inventario/:id', async (req, res) => {
        try {
            const { ObjectId } =
                require('mongodb');
            await
                db.collection("inventario").deleteOne
                    ({
                        _id: new
                            ObjectId(req.params.id)
                    });
            res.json({ ok: true });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });
    // actualizar
    app.put('/inventario/:id', async (req, res) => {
        try {
            const { ObjectId } =
                require('mongodb');
            await
                db.collection("inventario").updateOne
                    (
                        {
                            _id: new
                                ObjectId(req.params.id)
                        },
                        {
                            $set: {
                                stock_actual:
                                    req.body.stock_actual
                            }
                        }
                    );
            res.json({ ok: true });
        } catch (e) {
            res.status(500).json({
                error:
                    e.message
            });
        }
    });
    //Usuarios y roles 
    // Crear usuario
    app.post('/usuarios', async (req, res) => {
        try {
            const db = client.db('Refaccionaria');
            // rol puede ser: admin_general, ventas, almacen
            const nuevo = {
                nombre: req.body.nombre,
                usuario: req.body.usuario,
                password: req.body.password,
                rol: req.body.rol,
                activo: true,
                creado: new Date()
            };
            await db.collection('usuarios').insertOne(nuevo);
            res.json({ ok: true });
        } catch (e) { res.status(500).json({ error: e.message }) }
    });

    // Ver todos los usuarios
    app.get('/usuarios', async (req, res) => {
        const db = client.db('Refaccionaria');
        const lista = await db.collection('usuarios').find().toArray();
        res.json(lista);
    });

    // Borrar usuario
    app.delete('/usuarios/:id', async (req, res) => {
        const { ObjectId } = require('mongodb');
        const db = client.db('Refaccionaria');
        await db.collection('usuarios').deleteOne({ _id: new ObjectId(req.params.id) });
        res.json({ ok: true });
    });

    // ===== LOGIN =====
    app.post('/login', async (req, res) => {
        const db = client.db('Refaccionaria');
        const user = await db.collection('usuarios').findOne({
            usuario: req.body.usuario,
            password: req.body.password
        });
        if (!user) return res.json({ ok: false, msg: 'Usuario o contraseña incorrectos' });
        if (!user.activo) return res.json({ ok: false, msg: 'Usuario desactivado' });

        res.json({ ok: true, nombre: user.nombre, rol: user.rol, usuario: user.usuario });
    });
    // VENTAS 
    app.get('/ventas', async (req, res) => {
        const datos = await db.collection("ventas").find().sort({ fecha: -1 }).toArray();
        res.json(datos);
    });

    app.post('/ventas', async (req, res) => {
        try {
            const venta = req.body;
            // Guardar venta
            await db.collection("ventas").insertOne(venta);
            // Descontar stock producto por producto
            for (let item of venta.productos) {
                await db.collection("inventario").updateOne(
                    { codigo_interno: item.codigo },
                    { $inc: { stock_actual: -item.cantidad } }
                );
            }
            res.json({ ok: true });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    });
    // Eliminar venta y regresar stock
    app.delete('/ventas/:folio', async (req, res) => {
        try {
            let venta = await db.collection("ventas").findOne({ folio: req.params.folio });
            if (!venta) return res.json({ ok: false, error: 'No encontrada' });
            // Regresar stock
            for (let item of venta.productos) {
                await db.collection("inventario").updateOne(
                    { codigo_interno: item.codigo },
                    { $inc: { stock_actual: item.cantidad } }
                );
            }
            await db.collection("ventas").deleteOne({ folio: req.params.folio });
            res.json({ ok: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    });
    app.listen(3000, () => console.log("Listo en http//localhost:3000"));
}
start();
