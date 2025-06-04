document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('search-form');
    const input = document.getElementById('pokemon-id');
    const container = document.getElementById('pokemon-container');
    const nameEl = document.getElementById('pokemon-name');
    const captureEl = document.getElementById('pokemon-capture');
    const familyEl = document.getElementById('pokemon-family');
    const descEl = document.getElementById('pokemon-description');
    const imgEl = document.getElementById('pokemon-img');
    const errorEl = document.getElementById('error-message');

    // Couleurs par type principal
    const typeColors = {
        normal: '#A8A77A',
        fire: '#EE8130',
        water: '#6390F0',
        electric: '#F7D02C',
        grass: '#7AC74C',
        ice: '#96D9D6',
        fighting: '#C22E28',
        poison: '#A33EA1',
        ground: '#E2BF65',
        flying: '#A98FF3',
        psychic: '#F95587',
        bug: '#A6B91A',
        rock: '#B6A136',
        ghost: '#735797',
        dragon: '#6F35FC',
        dark: '#705746',
        steel: '#B7B7CE',
        fairy: '#D685AD'
    };

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        errorEl.textContent = '';
        let id = parseInt(input.value, 10);
        if (isNaN(id) || id < 1 || id > 898) {
            errorEl.textContent = 'Veuillez entrer un ID entre 1 et 898.';
            container.style.display = 'none';
            return;
        }
        try {
            // Récupérer les infos de base (type, image)
            const pokeRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            if (!pokeRes.ok) throw new Error('Pokémon non trouvé');
            const pokeData = await pokeRes.json();
            // Récupérer les infos de la species (nom FR, description, capture, famille)
            const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
            if (!speciesRes.ok) throw new Error('Pokémon non trouvé');
            const speciesData = await speciesRes.json();

            // Nom en français
            const frName = speciesData.names.find(n => n.language.name === 'fr')?.name || pokeData.name;
            // Description en français (première entrée propre)
            const frDesc = (speciesData.flavor_text_entries.find(e => e.language.name === 'fr')?.flavor_text || '').replace(/\f|\n/g, ' ');
            // Taux de capture
            const captureRate = speciesData.capture_rate;
            // Famille (genera en français)
            const frFamily = speciesData.genera.find(g => g.language.name === 'fr')?.genus || '';
            // Image officielle
            const imgUrl = pokeData.sprites.other['official-artwork'].front_default || pokeData.sprites.front_default;
            // Type principal
            const mainType = pokeData.types[0].type.name;
            // Couleur de bordure
            const borderColor = typeColors[mainType] || 'yellow';

            // Affichage
            nameEl.textContent = `#${id} ${frName}`;
            captureEl.textContent = `Taux de Capture : ${captureRate} %`;
            familyEl.textContent = `Famille : ${frFamily}`;
            descEl.textContent = frDesc;
            imgEl.src = imgUrl;
            imgEl.alt = frName;
            container.style.display = 'flex';
            container.style.borderColor = borderColor;

            // Barre de progression du taux de capture
            const captureBar = document.getElementById('capture-bar');
            // Nettoyage avant ajout
            captureBar.innerHTML = '';
            // Calcul du pourcentage (l'API donne sur 255)
            const percent = Math.round((captureRate / 255) * 100);
            // Dégradé selon la couleur du type principal
            const gradColor = typeColors[mainType] || 'yellow';
            const gradient = `linear-gradient(90deg, ${gradColor} 0%, #fff 100%)`;
            // Création de la barre interne
            const bar = document.createElement('div');
            bar.className = 'capture-bar-inner';
            bar.style.width = percent + '%';
            bar.style.background = gradient;
            captureBar.appendChild(bar);
        } catch (err) {
            errorEl.textContent = 'Erreur : ' + err.message;
            container.style.display = 'none';
        }
    });
});