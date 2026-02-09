import { Decimal } from '@prisma/client/runtime/client';
import * as model from '../models/movieModel.js';
import prisma from '../utils/prismaClient.js';

export const getAll = async (req, res) => {
    try {
        const movies = await model.findAll(req.query);

        if (!movies || movies.length === 0) {
            return res.status(200).json({
                message: 'Nenhum filme encontrado.',
            });
        }
        res.json(movies);
    } catch (error) {
        console.error('Erro ao buscar:', error);
        res.status(500).json({ error: 'Erro ao buscar registros' });
    }
};

export const create = async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                error: 'Corpo da requisição vazio. Envie os dados do filme!',
            });
        }

        const { title, description, duration, genre, rating, avialable } = req.body;

        if (!title)
            return res.status(400).json({
                error: 'O title (title) é obrigatório!',
            });
        // title não pode ser duplicado
        const titleExists = await prisma.movie.findFirst({
            where: { title: title },
        });
        if (titleExists) {
            return res.status(400).json({
                error: 'O title (title) já existe. Por favor, escolha outro título.',
            });
        }
        // O title (title) deve conter entre 3 e 255 caracteres
        if (title < 3 || title.length > 255) {
            return res.status(400).json({
                error: 'O title (title) deve conter entre 3 e 255 caracteres.',
            });
        }

        // O duration é obrigatório, deve ser um número inteiro e deve menor que 300
        if (!duration || duration > 300 || duration <= 0)
            return res.status(400).json({
                error: 'O duration (duration) é obrigatório e deve ser maior que zero e menor que 300!',
            });

        // O description é opcional, mas deve conter entre 10 e 1000 caracteres
        if (description && (description.length < 10 || description.length > 1000)) {
            return res.status(400).json({
                error: 'O description (description) deve conter entre 10 e 1000 caracteres.',
            });
        }

        // O genre é obrigatório
        if (!genre) return res.status(400).json({ error: 'O genre (genre) é obrigatório!' });

        if (genre == 'terror' && rating > 8) {
            return res.status(400).json({
                error: 'O filme com o gênero terror não pode ter a nota maior que 8.',
            });
        }

        // só pode ser um dos seguintes gêneros
        if (
            genre === 'ação' ||
            genre === 'drama' ||
            genre === 'comédia' ||
            genre === 'terror' ||
            genre === 'romance' ||
            genre === 'animação' ||
            genre === 'ficção científica' ||
            genre === 'suspense'
        ) {
            return res.status(400).json({
                error: 'O genre (genre) deve ser um dos seguintes: ação, drama, comédia, terror, romance, animação, ficção científica ou suspense.',
            });
        }

        // O campo avialable deve ser true para ser criado
        if (avialable !== true) {
            return res
                .status(400)
                .json({ error: 'O campo avialable não pode ser false para ser criado.' });
        }

        // filmes com rating entre 0 e 10
        if (rating < 0 || rating > 10) {
            return res
                .status(400)
                .json({ error: 'O rating (rating) deve ser um número entre 0 e 10.' });
        }

        const data = await model.create({
            title,
            description,
            genre,
            duration: parseInt(duration),
            rating: rating ? new Decimal(rating) : undefined,
            avialable,
        });

        res.status(201).json({
            message: 'Filme cadastrado com sucesso!',
            data,
        });
    } catch (error) {
        console.error('Erro ao criar:', error);
        res.status(500).json({ error: 'Erro interno no servidor ao salvar o registro.' });
    }
};

export const getById = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const data = await model.findById(id);
        if (!data) {
            return res.status(404).json({ error: 'Filme não encontrado.' });
        }
        res.json({ data });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        res.status(500).json({ error: 'Erro ao buscar filme' });
    }
};

export const update = async (req, res) => {
    try {
        const { id } = req.params;

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                error: 'Corpo da requisição vazio. Envie os dados do filme!',
            });
        }

        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

        const exists = await model.findById(id);
        if (!exists) {
            return res.status(404).json({ error: 'Filme não encontrado para atualizar.' });
        }

        const { title, description, duration, genre, rating, avialable } = req.body;

        if (avialable === false) {
            return res
                .status(400)
                .json({ error: 'O campo avialable (avialable) não pode ser false.' });
        }

        const updateData = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (genre !== undefined) updateData.genre = genre;
        if (duration !== undefined) updateData.duration = parseInt(duration);
        if (rating !== undefined) updateData.rating = new Decimal(rating);
        if (avialable !== undefined) updateData.avialable = avialable;

        const data = await model.update(id, updateData);
        res.json({
            message: `O filme "${data.title}" foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);
        res.status(500).json({ error: 'Erro ao atualizar registro' });
    }
};

export const remove = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido.' });

        const exists = await model.findById(id);
        if (!exists) {
            return res.status(404).json({ error: 'Filme não encontrado para deletar.' });
        }

        if (exists.rating >= 9)
            return res
                .status(400)
                .json({ error: 'O filme não pode ser deletado pois possui rating >= 9.' });

        await model.remove(id);
        res.json({
            message: `O filme "${exists.title}" foi deletado com sucesso!`,
            deletado: exists,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        res.status(500).json({ error: 'Erro ao deletar registro' });
    }
};
