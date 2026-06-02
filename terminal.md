$ pwd
/home/user1
$ ls -la
find ~ -maxdepth 3 -type d -name "backend" -o -name "frontend"
which nginx
nginx -v
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
node -v
npm -v
pm2 -v
total 36
drwxr-x--- 6 user1 user1 4096 Jun  2 13:35 .
drwxr-xr-x 3 root  root  4096 Jun  2 11:54 ..
-rw-r--r-- 1 user1 user1  220 Mar 31  2024 .bash_logout
-rw-r--r-- 1 user1 user1 3771 Mar 31  2024 .bashrc
drwx------ 2 user1 user1 4096 Jun  2 12:05 .cache
drwxrwxr-x 5 user1 user1 4096 Jun  2 13:35 .nvm
drwxrwxr-x 5 user1 user1 4096 Jun  2 13:28 olimpman
-rw-r--r-- 1 user1 user1  903 Jun  2 13:35 .profile
drwx------ 2 user1 user1 4096 Jun  2 13:25 .ssh
$ /home/user1/olimpman/frontend
/home/user1/olimpman/backend
$ /usr/sbin/nginx
$ nginx version: nginx/1.24.0 (Ubuntu)
$ $ $ -sh: 8: node: not found
$ -sh: 9: npm: not found
$ -sh: 10: pm2: not found
$ export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

command -v nvm
nvm install 22
nvm alias default 22
nvm use 22

node -v
npm -v
$ $ $ nvm
$ Downloading and installing node v22.22.3...
Downloading https://nodejs.org/dist/v22.22.3/node-v22.22.3-linux-x64.tar.xz...
############################################################################################################################################# 100.0%
Computing checksum with sha256sum
Checksums matched!
Now using node v22.22.3 (npm v10.9.8)
Creating default alias: default -> 22 (-> v22.22.3)
$ default -> 22 (-> v22.22.3)
$ Now using node v22.22.3 (npm v10.9.8)
$ $ v22.22.3
$ 10.9.8
$ cd /home/user1/olimpman/backend
npm ci
npm run build
npm warn deprecated prebuild-install@7.1.3: No longer maintained. Please contact the author of the relevant native addon; alternatives are available.

added 139 packages, and audited 140 packages in 3s

36 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
npm notice
npm notice New major version of npm available! 10.9.8 -> 11.16.0
npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.16.0
npm notice To update run: npm install -g npm@11.16.0
npm notice
$ 
> backend@1.0.0 build
> tsc --noEmit

$ cd /home/user1/olimpman/frontend
npm ci
VITE_API_URL=/api npm run build
npm warn deprecated node-domexception@1.0.0: Use your platform's native DOMException instead

added 531 packages, and audited 532 packages in 10s

152 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
$ 
> frontend@0.0.0 build
> tsc -b && vite build

vite v8.0.14 building client environment for production...
✓ 1777 modules transformed.
computing gzip size...
dist/index.html                                              0.45 kB │ gzip:  0.29 kB
dist/assets/geist-cyrillic-ext-wght-normal-DjL33-gN.woff2    7.42 kB
dist/assets/geist-vietnamese-wght-normal-6IgcOCM7.woff2      8.00 kB
dist/assets/geist-cyrillic-wght-normal-BEAKL7Jp.woff2       15.08 kB
dist/assets/geist-latin-ext-wght-normal-DC-KSUi6.woff2      16.51 kB
dist/assets/geist-latin-wght-normal-BgDaEnEv.woff2          29.40 kB
dist/assets/index-JoB3ZNbh.css                              17.71 kB │ gzip:  4.47 kB
dist/assets/index-BcI2uyr4.js                              240.71 kB │ gzip: 72.80 kB

✓ built in 534ms
$ export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

npm install -g pm2
cd /home/user1/olimpman/backend
pm2 start npm --name olimpman-backend -- run start
pm2 save
pm2 status

added 90 packages in 13s

8 packages are looking for funding
  run `npm fund` for details
$ $ 
                        -------------

__/\\\\\\\\\\\\\____/\\\\____________/\\\\____/\\\\\\\\\_____
 _\/\\\/////////\\\_\/\\\\\\________/\\\\\\__/\\\///////\\\___
  _\/\\\_______\/\\\_\/\\\//\\\____/\\\//\\\_\///______\//\\\__
   _\/\\\\\\\\\\\\\/__\/\\\\///\\\/\\\/_\/\\\___________/\\\/___
    _\/\\\/////////____\/\\\__\///\\\/___\/\\\________/\\\//_____
     _\/\\\_____________\/\\\____\///_____\/\\\_____/\\\//________
      _\/\\\_____________\/\\\_____________\/\\\___/\\\/___________
       _\/\\\_____________\/\\\_____________\/\\\__/\\\\\\\\\\\\\\\_
        _\///______________\///______________\///__\///////////////__


                          Runtime Edition

        PM2 is a Production Process Manager for Node.js applications
                     with a built-in Load Balancer.

                Start and Daemonize any application:
                $ pm2 start app.js

                Load Balance 4 instances of api.js:
                $ pm2 start api.js -i 4

                Monitor in production:
                $ pm2 monitor

                Make pm2 auto-boot at server restart:
                $ pm2 startup

                To go further checkout:
                http://pm2.io/


                        -------------

[PM2] Spawning PM2 daemon with pm2_home=/home/user1/.pm2
[PM2] PM2 Successfully daemonized
[PM2] Starting /home/user1/.nvm/versions/node/v22.22.3/bin/npm in fork_mode (1 instance)
[PM2] Done.
┌────┬─────────────────────┬─────────────┬─────────┬─────────┬──────────┬────────┬──────┬───────────┬──────────┬──────────┬──────────┬──────────┐
│ id │ name                │ namespace   │ version │ mode    │ pid      │ uptime │ ↺    │ status    │ cpu      │ mem      │ user     │ watching │
├────┼─────────────────────┼─────────────┼─────────┼─────────┼──────────┼────────┼──────┼───────────┼──────────┼──────────┼──────────┼──────────┤
│ 0  │ olimpman-backend    │ default     │ 0.39.7  │ fork    │ 30136    │ 0s     │ 0    │ online    │ 0%       │ 28.1mb   │ user1    │ disabled │
└────┴─────────────────────┴─────────────┴─────────┴─────────┴──────────┴────────┴──────┴───────────┴──────────┴──────────┴──────────┴──────────┘
$ [PM2] Saving current process list...
[PM2] Successfully saved in /home/user1/.pm2/dump.pm2
$ ┌────┬─────────────────────┬─────────────┬─────────┬─────────┬──────────┬────────┬──────┬───────────┬──────────┬──────────┬──────────┬──────────┐
│ id │ name                │ namespace   │ version │ mode    │ pid      │ uptime │ ↺    │ status    │ cpu      │ mem      │ user     │ watching │
├────┼─────────────────────┼─────────────┼─────────┼─────────┼──────────┼────────┼──────┼───────────┼──────────┼──────────┼──────────┼──────────┤
│ 0  │ olimpman-backend    │ default     │ 0.39.7  │ fork    │ 30136    │ 0s     │ 0    │ online    │ 0%       │ 70.4mb   │ user1    │ disabled │
└────┴─────────────────────┴─────────────┴─────────┴─────────┴──────────┴────────┴──────┴───────────┴──────────┴──────────┴──────────┴──────────┘
$ 