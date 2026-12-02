import os
from netmiko import ConnectHandler
from netmiko.exceptions import NetmikoTimeoutException, NetmikoAuthenticationException

# Configuration de l'équipement
# Remplacez les valeurs si nécessaire (notamment le device_type)
device = {
    "device_type": "huawei",          # Type d'appareil (Huawei pour eNSP)
    "host": "192.168.10.10",          # L'IP de votre switch
    "username": "admin",              # Utilisateur configuré sur le switch
    "password": "admin123",           # Mot de passe configuré sur le switch
    "port": 22,
    "timeout": 10,
    "banner_timeout": 15,
    "global_delay_factor": 0.5,       # Ralentit un peu Netmiko pour eNSP
    "fast_cli": False,                # Très important pour les équipements Huawei
    "session_log": "test_netmiko.log",# Garde une trace de la session SSH (utile si ça échoue)
    
    # Contourne les erreurs d'algorithmes SSH (si vous avez rétrogradé Paramiko < 5.0)
    "disabled_algorithms": {
        "pubkeys": ["rsa-sha2-256", "rsa-sha2-512"],
        "kex": ["diffie-hellman-group1-sha1"]
    }
}

def main():
    print(f"Tentative de connexion à {device['host']}...")
    
    try:
        # 1. Connexion
        net_connect = ConnectHandler(**device)
        print("✅ Connexion réussie !")

        # 2. Vérification du prompt et du mode
        prompt = net_connect.find_prompt()
        print(f"Prompt actuel : {prompt}")

        # 3. Envoi d'une commande basique Huawei
        cmd = "display version"
        print(f"\nEnvoi de la commande : {cmd}")
        output = net_connect.send_command(cmd)
        
        print("\n--- DÉBUT DE LA SORTIE ---")
        # On affiche que les 15 premières lignes pour ne pas polluer le terminal
        print("\n".join(output.splitlines()[:15]))
        print("--- FIN DE LA SORTIE ---\n")

        # 4. Déconnexion propre
        net_connect.disconnect()
        print("🔌 Session fermée proprement.")

    except NetmikoAuthenticationException:
        print("❌ Erreur d'authentification : Vérifiez le nom d'utilisateur et le mot de passe.")
    except NetmikoTimeoutException:
        print("❌ Timeout : Le switch ne répond pas. Vérifiez le câblage Cloud et le ping.")
    except Exception as e:
        print(f"❌ Erreur inattendue : {e}")

if __name__ == "__main__":
    main()